// Runs only for /assets/resume.pdf and /assets/resume-en.pdf (see site/_routes.json).
// The PDF is served as usual; a download is counted in D1. Logic and tests: lib/download-counter.js.
import { countDownload } from "../../lib/download-counter.js";

export const onRequest = countDownload;
