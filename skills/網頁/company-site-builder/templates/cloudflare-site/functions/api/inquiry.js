// POST /api/inquiry：前台詢價表單。邏輯與測試：lib/inquiry.js、scripts/test-inquiry.mjs。
import { handleInquiry } from "../../lib/inquiry.js";

export const onRequest = (context) => handleInquiry(context);
