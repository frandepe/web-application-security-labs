import { stores, disconnect, modes } from "./config.js";
import { hashPassword } from "./password.js";

async function seed() {
  for (const mode of modes) {
    const passwordHash = await hashPassword("LocalStore!2026");
    await stores[mode].$transaction(async (tx) => {
      if (await tx.user.count()) return;
      const [alice, bob] = await Promise.all(
        ["Alice", "Bob", "Morgan"].map((name) =>
          tx.user.create({
            data: {
              name,
              email: name.toLowerCase() + "@example.test",
              passwordHash,
              role: name === "Morgan" ? "ADMIN" : "USER",
            },
          }),
        ),
      );
      if (!alice || !bob) throw Error("Missing fixtures");
      const keyboard = await tx.product.create({
        data: {
          name: "Keyboard",
          description: "USB keyboard",
          price: 4500,
          stock: 9,
        },
      });
      const mouse = await tx.product.create({
        data: {
          name: "Mouse",
          description: "Optical mouse",
          price: 1800,
          stock: 18,
        },
      });
      await tx.product.create({
        data: {
          name: "Stand",
          description: "Laptop stand",
          price: 3200,
          stock: 0,
        },
      });
      for (const [user, product, quantity] of [
        [alice, keyboard, 1],
        [bob, mouse, 2],
      ] as const) {
        await tx.order.create({
          data: {
            userId: user.id,
            total: product.price * quantity,
            items: {
              create: {
                productId: product.id,
                unitPrice: product.price,
                quantity,
              },
            },
          },
        });
      }
    });
  }
}
seed()
  .catch(() => {
    console.error("Seed failed");
    process.exitCode = 1;
  })
  .finally(disconnect);
