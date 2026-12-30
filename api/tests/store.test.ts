import { beforeAll, afterAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { once } from "node:events";
import { createApp } from "../src/app.js";
import { stores, disconnect } from "../src/config.js";

const server = createApp().listen(0, "127.0.0.1");
const email = randomUUID() + "@example.test";
const password = "LocalStore!2026";
const db = stores.secure;
let origin: string;
let alice: string;
let bob: string;
let admin: string;
let productId: number;

async function request(
  path: string,
  token?: string,
  body?: unknown,
  method = body ? "POST" : "GET",
) {
  const response = await fetch(origin + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json()) };
}
async function login(name: string, mode = "secure") {
  const result = await request("/api/v1/" + mode + "/login", undefined, {
    email: name + "@example.test",
    password,
  });
  expect(result.status).toBe(200);
  return result.data.token as string;
}
const base = "/api/v1/secure";
beforeAll(async () => {
  if (!server.listening) await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw Error();
  origin = "http://127.0.0.1:" + address.port;
  alice = await login("alice");
  bob = await login("bob");
  admin = await login("morgan");
  productId = (
    await db.product.create({
      data: { name: randomUUID(), description: "Test", price: 123, stock: 1 },
    })
  ).id;
});
afterAll(async () => {
  server.close();
  try {
    if (productId) {
      await db.order.deleteMany({ where: { items: { some: { productId } } } });
      await db.product.delete({ where: { id: productId } });
    }
    await db.user.deleteMany({ where: { email } });
  } finally {
    await disconnect();
  }
});
it("limits profile claims and keeps development routes out of secure mode", async () => {
  const claims = jwt.decode(alice);
  expect(claims).toMatchObject({ aud: "secure", iss: "store-lab" });
  expect(claims).not.toHaveProperty("email");
  expect(claims).not.toHaveProperty("name");
  expect((await request(base + "/catalog/summary")).status).toBe(404);
  expect((await request("/api/v1/vulnerable/catalog/summary")).status).toBe(
    200,
  );
  const response = await fetch(origin + base + "/me", {
    headers: { Authorization: "Bearer " + alice },
  });
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
});
it("checks readiness and public catalog", async () => {
  expect((await request("/health")).status).toBe(200);
  expect((await request(base + "/products?q=Mouse")).data[0].name).toBe(
    "Mouse",
  );
  expect((await request(base + "/products/" + productId)).data.price).toBe(123);
});
it("rejects privilege fields and returns only the public profile", async () => {
  const body = { email, password, name: "Test" };
  expect(
    (await request(base + "/register", undefined, { ...body, role: "ADMIN" }))
      .status,
  ).toBe(400);
  const result = await request(base + "/register", undefined, body);
  expect(result.status).toBe(201);
  expect(result.data.role).toBe("USER");
  expect(result.data).not.toHaveProperty("passwordHash");
  expect((await request(base + "/register", undefined, body)).status).toBe(409);
});
it("enforces authentication, audience separation and admin access", async () => {
  expect((await request(base + "/me")).status).toBe(401);
  expect((await request(base + "/me", alice)).data.email).toBe(
    "alice@example.test",
  );
  expect(
    (await request(base + "/me", await login("alice", "vulnerable"))).status,
  ).toBe(401);
  expect((await request(base + "/admin/users", bob)).status).toBe(403);
  const users = await request(base + "/admin/users", admin);
  expect(users.status).toBe(200);
  expect(JSON.stringify(users)).not.toContain("passwordHash");
  const path = base + "/admin/products/" + productId;
  expect((await request(path, alice, { stock: 2 }, "PATCH")).status).toBe(403);
  expect((await request(path, admin, { stock: 1 }, "PATCH")).status).toBe(200);
});
it("rejects client pricing, rolls back and serializes competing purchases", async () => {
  const order = (quantity: number) =>
    request(base + "/orders", alice, { items: [{ productId, quantity }] });
  expect((await order(11)).status).toBe(400);
  expect(
    (
      await request(base + "/orders", alice, {
        items: [{ productId, quantity: 1, unitPrice: 1 }],
      })
    ).status,
  ).toBe(400);
  expect(
    (
      await request(base + "/orders", alice, {
        items: [
          { productId, quantity: 1 },
          { productId: 2147483647, quantity: 1 },
        ],
      })
    ).status,
  ).toBe(409);
  const pair = await Promise.all([order(1), order(1)]);
  expect(pair.map((r) => r.status).sort()).toEqual([201, 409]);
  const created = pair.find((r) => r.status === 201)?.data;
  expect(created.total).toBe(123);
  const path = base + "/orders/" + created.id;
  expect((await request(path, alice)).status).toBe(200);
  expect((await request(path, bob)).status).toBe(404);
  expect(
    (await request(base + "/orders", bob)).data.every(
      (o: { id: number }) => o.id !== created.id,
    ),
  ).toBe(true);
  expect(
    (await request("/api/v1/vulnerable/products/" + productId)).status,
  ).toBe(404);
});
it("uses uniform login failures and a bounded attempt window", async () => {
  for (const email of ["alice@example.test", "missing@example.test"]) {
    const result = await request(base + "/login", undefined, {
      email,
      password: "bad",
    });
    expect(result.error.code).toBe("INVALID_CREDENTIALS");
  }
  const limited = createApp().listen(0, "127.0.0.1");
  await once(limited, "listening");
  const address = limited.address();
  try {
    if (!address || typeof address === "string") throw Error();
    for (let i = 1; i <= 11; i++) {
      const response = await fetch(
        "http://127.0.0.1:" + address.port + base + "/login",
        { method: "POST" },
      );
      expect(response.status).toBe(i === 11 ? 429 : 400);
    }
  } finally {
    limited.close();
  }
});
