// GET／POST /admin/api/inquiries：後台詢價清單與狀態。邏輯與測試：lib/inquiry.js、scripts/test-inquiry.mjs。
import { handleAdminInquiries } from "../../../lib/inquiry.js";

export const onRequest = (context) => handleAdminInquiries(context);
