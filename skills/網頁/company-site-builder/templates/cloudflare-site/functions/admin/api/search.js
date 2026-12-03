// GET /admin/api/search: Google Search Console numbers for the private dashboard. Logic and tests: lib/admin-search.js.
import { handleSearch } from "../../../lib/admin-search.js";

export const onRequestGet = (context) => handleSearch(context);
