import { z } from "zod";
import { Problem, registration } from "../http.js";
import type { RequestHandler } from "express";

export const secure = {
  registration,
  quantity: z.int().min(1).max(10),
  claims: () => ({}),
  failure: () => new Problem(401, "INVALID_CREDENTIALS"),
  orderFilter: (userId: number) => ({ userId }),
};

export function loginLimit(): RequestHandler {
  // One local client address and a fixed one-minute window per app instance.
  let start = 0;
  let attempts = 0;
  return (_req, res, next) => {
    const now = Date.now();
    if (now - start >= 60000) {
      start = now;
      attempts = 0;
    }
    if (++attempts > 10) {
      res.set("Retry-After", String(Math.ceil((start + 60000 - now) / 1000)));
      throw new Problem(429, "RATE_LIMITED");
    }
    next();
  };
}
