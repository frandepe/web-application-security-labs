import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      },
    );
  });
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt);
  return salt + "." + key.toString("hex");
}
export async function matches(password: string, hash: string) {
  const [salt, key] = hash.split(".");
  if (!salt || !key) return false;
  return timingSafeEqual(await derive(password, salt), Buffer.from(key, "hex"));
}
