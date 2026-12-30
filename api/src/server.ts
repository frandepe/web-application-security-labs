import { createApp } from "./app.js";
import { host, disconnect } from "./config.js";

const server = createApp().listen(3000, host, () =>
  console.info("Lab listening on port 3000"),
);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () =>
    server.close(() => {
      void disconnect();
    }),
  );
}
