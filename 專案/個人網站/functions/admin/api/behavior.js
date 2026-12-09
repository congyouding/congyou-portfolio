// GET /admin/api/behavior: clicks, scroll depth, entry and exit pages (PostHog) for the private dashboard. Logic and tests: lib/admin-behavior.js.
import { handleBehavior } from "../../../lib/admin-behavior.js";

export const onRequestGet = (context) => handleBehavior(context);
