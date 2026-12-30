import { PrismaClient } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { z } from "zod";

export const modes = ["secure", "vulnerable"] as const;
export type Mode = (typeof modes)[number];
export const host =
  process.env.LAB_CONTAINER === "true" ? "0.0.0.0" : "127.0.0.1";
function database(mode: Mode) {
  const url = new URL(z.url().parse(process.env.DATABASE_URL));
  if (!["db", "127.0.0.1", "localhost"].includes(url.hostname))
    throw Error("Local lab database required");
  url.searchParams.set("schema", mode);
  return new PrismaClient({ datasourceUrl: url.href });
}
export const stores = {
  secure: database("secure"),
  vulnerable: database("vulnerable"),
};
export const keys = { secure: randomBytes(32), vulnerable: randomBytes(32) };
export async function disconnect() {
  await Promise.all(modes.map((mode) => stores[mode].$disconnect()));
}
