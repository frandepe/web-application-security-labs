import { execFileSync } from "node:child_process";
import { modes } from "./config.js";

for (const mode of modes) {
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set("schema", mode);
  execFileSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: url.href },
    },
  );
}
