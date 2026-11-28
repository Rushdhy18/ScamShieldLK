import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });
const { default: app } = await import("./app.js");
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`ScamShield LK listening on port ${port}`));
