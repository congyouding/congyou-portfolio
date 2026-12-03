// Makes the values for the /admin password (run on your own computer, nothing is sent anywhere):
//   node scripts/hash-password.mjs
// It asks for the password twice and prints ADMIN_PASS_HASH and a new ADMIN_SESSION_SECRET.
// Paste both into Cloudflare Pages as secret environment variables. The password itself is not stored anywhere.
import readline from "node:readline";
import { makeHash } from "../lib/admin-login.js";

// Plain line input; the password is shown while typing so you can check it (run it where nobody is watching,
// then type `cls` to clear the screen). Empty lines are ignored (some terminals send a stray Enter at the start).
// If letters do not appear, the Chinese input method is on: press Shift (or Ctrl+Space) to switch to English.
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();
async function ask(prompt) {
  for (;;) {
    rl.output.write(prompt);
    const { value, done } = await lines.next();
    if (done) process.exit(1);
    if (value.trim().length) return value;
  }
}

const a = await ask("新密碼（至少 12 個字元）：");
if (a.length < 12) { console.error("太短了，至少 12 個字元。"); process.exit(1); }
const b = await ask("再輸入一次：");
if (a !== b) { console.error("兩次不一樣，請重來。"); process.exit(1); }
rl.close();
const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
console.log("\n把下面兩個值貼到 Cloudflare Pages 的環境變數（類型選「密碼／機密」）：\n");
console.log("ADMIN_PASS_HASH");
console.log(await makeHash(a));
console.log("\nADMIN_SESSION_SECRET");
console.log(secret);
console.log("\n另外再加 ADMIN_USER（你的帳號名稱，自己決定）。");
