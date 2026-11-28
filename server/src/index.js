import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`ScamShield LK listening on port ${port}`));
