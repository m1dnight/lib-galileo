import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/infrastructure/sidecar/schema.ts",
  dialect: "sqlite",
});
