import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";

export class Problem extends Error {
  constructor(
    readonly status: number,
    code: string,
  ) {
    super(code);
  }
}
export const errors: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) return next(error);
  let problem = new Problem(500, "INTERNAL_ERROR");
  if (error instanceof Problem) problem = error;
  else if (error instanceof z.ZodError || error instanceof SyntaxError)
    problem = new Problem(400, "INVALID_INPUT");
  else if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  )
    problem = new Problem(409, "CONFLICT");
  else if (
    typeof error === "object" &&
    error &&
    "status" in error &&
    [400, 413, 415].includes(Number(error.status))
  )
    problem = new Problem(Number(error.status), "INVALID_BODY");
  res.status(problem.status).json({ error: { code: problem.message } });
};
export const id = z.int().positive().max(2147483647);
export const pathId = z
  .string()
  .regex(/^[1-9]\d{0,9}$/)
  .transform(Number)
  .pipe(id);
export const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(128),
});
export const registration = credentials.extend({
  name: z.string().trim().min(1).max(80),
  password: z.string().min(12).max(128),
});
export const profile = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};
