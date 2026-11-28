import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });
const { default: app } = await import("./app.js");
const port = Number(process.env.PORT || 5000);
const host = process.env.HOST?.trim() || "127.0.0.1";
export const server = app.listen(port, host, () =>
  console.log(`ScamShield LK listening at http://${host}:${port}`),
);
