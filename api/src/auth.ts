import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";
import { keys, type Mode, stores } from "./config.js";
import { Problem, profile, id } from "./http.js";

export function authenticate(mode: Mode): RequestHandler {
  return async (req, res, next) => {
    const token = req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    let userId: number;
    try {
      const claims = jwt.verify(token ?? "", keys[mode], {
        algorithms: ["HS256"],
        issuer: "store-lab",
        audience: mode,
      });
      if (typeof claims === "string" || !claims.exp) throw Error();
      userId = id.parse(Number(claims.sub));
    } catch {
      throw new Problem(401, "UNAUTHORIZED");
    }
    const user = await stores[mode].user.findUnique({
      where: { id: userId },
      select: profile,
    });
    if (!user) throw new Problem(401, "UNAUTHORIZED");
    res.locals.user = user;
    next();
  };
}
export const admin: RequestHandler = (_req, res, next) => {
  if (res.locals.user.role !== "ADMIN") throw new Problem(403, "FORBIDDEN");
  next();
};
