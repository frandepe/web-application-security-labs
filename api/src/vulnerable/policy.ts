import { z } from "zod";
import type { User } from "@prisma/client";
import { Problem, registration } from "../http.js";

// Deliberate lab weaknesses. These policies only apply to synthetic fixtures.
export const vulnerable = {
  // Lab 02: a short password passes the registration policy.
  registration: registration.extend({ password: z.string().min(1).max(128) }),
  // Lab 02: accepts numeric strings and omits the ten-unit business limit.
  quantity: z.coerce.number().int().positive().max(100),
  // Lab 04: redundant personal data is visible in the signed payload.
  claims: (user: User) => ({ email: user.email, name: user.name }),
  // Lab 03: account-specific failures disclose registration status.
  failure: (exists: boolean) =>
    new Problem(401, exists ? "WRONG_PASSWORD" : "UNKNOWN_ACCOUNT"),
  // Lab 08: detail lookup omits the owner constraint.
  orderFilter: () => ({}),
};
