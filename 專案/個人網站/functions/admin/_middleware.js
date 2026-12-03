// Runs before everything under /admin (the page and /admin/api/*): Access check plus your own password.
// Logic and tests: lib/admin-login.js, scripts/test-admin.mjs.
import { adminGate } from "../../lib/admin-login.js";

export const onRequest = (context) => adminGate(context);
