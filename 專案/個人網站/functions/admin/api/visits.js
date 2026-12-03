// GET /admin/api/visits: website visitor numbers (Cloudflare Web Analytics) for the private dashboard. Logic and tests: lib/admin-visits.js.
import { handleVisits } from "../../../lib/admin-visits.js";

export const onRequestGet = (context) => handleVisits(context);
