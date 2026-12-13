import { existsSync } from "node:fs";

// Next.js loads .env.local itself. The database scripts run outside Next.js.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
