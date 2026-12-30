import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { keys, stores, type Mode } from "../config.js";
import { credentials, id, pathId, Problem, profile } from "../http.js";
import { authenticate, admin } from "../auth.js";
import { hashPassword, matches } from "../password.js";
import { secure, loginLimit } from "../secure/policy.js";
import { vulnerable } from "../vulnerable/policy.js";

const withItems = { items: true };
export function store(mode: Mode) {
  const router = Router();
  const db = stores[mode];
  const policy = mode === "secure" ? secure : vulnerable;
  const auth = authenticate(mode);
  const checkout = z.strictObject({
    items: z
      .array(z.strictObject({ productId: id, quantity: policy.quantity }))
      .min(1)
      .max(10),
  });
  const dummyHash = hashPassword("unused local placeholder");

  if (mode === "secure") {
    router.use((_req, res, next) => {
      res.set({
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      next();
    });
    router.post("/login", loginLimit());
    router.post("/register", loginLimit());
  } else {
    // Labs 05 and 06: a development inventory is still mounted.
    router.get("/catalog/summary", async (_req, res) => {
      res.json({
        data: {
          products: await db.product.count(),
          outOfStock: await db.product.count({ where: { stock: 0 } }),
        },
      });
    });
  }
  router.post("/register", async (req, res) => {
    const { name, email, password } = policy.registration.parse(req.body);
    const passwordHash = await hashPassword(password);
    const user = await db.user.create({
      data: { name, email, passwordHash },
      select: profile,
    });
    res.status(201).json({ data: user });
  });
  router.post("/login", async (req, res) => {
    const { email, password } = credentials.parse(req.body);
    const user = await db.user.findUnique({ where: { email } });
    const valid = await matches(
      password,
      user?.passwordHash ?? (await dummyHash),
    );
    if (!user || !valid) throw policy.failure(Boolean(user));
    const token = jwt.sign(policy.claims(user), keys[mode], {
      issuer: "store-lab",
      audience: mode,
      subject: String(user.id),
      algorithm: "HS256",
      expiresIn: "15m",
    });
    res.json({ data: { token } });
  });
  router.get("/me", auth, (_req, res) => {
    res.json({ data: res.locals.user });
  });
  router.get("/products", async (req, res) => {
    const { q } = z
      .strictObject({ q: z.string().trim().max(80).optional() })
      .parse(req.query);
    const data = await db.product.findMany({
      where: { name: { contains: q, mode: "insensitive" } },
      orderBy: { id: "asc" },
      take: 100,
    });
    res.json({ data });
  });
  router.get("/products/:id", async (req, res) => {
    const data = await db.product.findUnique({
      where: { id: pathId.parse(req.params.id) },
    });
    if (!data) throw new Problem(404, "NOT_FOUND");
    res.json({ data });
  });
  router.post("/orders", auth, async (req, res) => {
    const { items } = checkout.parse(req.body);
    if (new Set(items.map((item) => item.productId)).size !== items.length)
      throw new Problem(400, "DUPLICATE_PRODUCT");
    const userId: number = res.locals.user.id;
    const data = await db.$transaction(async (tx) => {
      const lines = [];
      // Lock inventory in a consistent order and roll back the entire cart on failure.
      for (const { productId, quantity } of items.sort(
        (a, b) => a.productId - b.productId,
      )) {
        const result = await tx.product.updateMany({
          where: { id: productId, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (!result.count) throw new Problem(409, "UNAVAILABLE");
        const product = await tx.product.findUniqueOrThrow({
          where: { id: productId },
        });
        lines.push({ productId, quantity, unitPrice: product.price });
      }
      const total = lines.reduce(
        (sum, line) => sum + line.quantity * line.unitPrice,
        0,
      );
      return tx.order.create({
        data: { userId, total, items: { create: lines } },
        include: withItems,
      });
    });
    res.status(201).json({ data });
  });
  router.get("/orders", auth, async (_req, res) => {
    const data = await db.order.findMany({
      where: { userId: res.locals.user.id },
      include: withItems,
      take: 100,
      orderBy: { id: "desc" },
    });
    res.json({ data });
  });
  router.get("/orders/:id", auth, async (req, res) => {
    const data = await db.order.findFirst({
      where: {
        id: pathId.parse(req.params.id),
        ...policy.orderFilter(res.locals.user.id),
      },
      include: withItems,
    });
    if (!data) throw new Problem(404, "NOT_FOUND");
    res.json({ data });
  });
  router.get("/admin/users", auth, admin, async (_req, res) => {
    res.json({
      data: await db.user.findMany({
        select: profile,
        take: 100,
        orderBy: { id: "asc" },
      }),
    });
  });
  router.patch("/admin/products/:id", auth, admin, async (req, res) => {
    const productId = pathId.parse(req.params.id);
    const change = z
      .strictObject({ stock: z.int().min(0).max(100000) })
      .parse(req.body);
    const result = await db.product.updateMany({
      where: { id: productId },
      data: change,
    });
    if (!result.count) throw new Problem(404, "NOT_FOUND");
    res.json({ data: { id: productId, ...change } });
  });
  return router;
}
