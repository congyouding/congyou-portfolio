// GET /admin/api/stats: download numbers for the private dashboard. Logic and tests: lib/admin-stats.js.
import { handleStats } from "../../../lib/admin-stats.js";

export const onRequestGet = (context) => handleStats(context);
