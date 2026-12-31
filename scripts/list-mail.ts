import fs from "node:fs";
import path from "node:path";

const outboxPath = path.join(process.cwd(), ".eventflow-mail", "outbox.jsonl");

if (!fs.existsSync(outboxPath)) {
  console.log("No local emails captured yet (.eventflow-mail/outbox.jsonl does not exist).");
  process.exit(0);
}

const lines = fs
  .readFileSync(outboxPath, "utf8")
  .split(/\r?\n/)
  .filter((line) => line.trim().length > 0);

console.log(`Captured local emails (${lines.length}):\n`);

for (const line of lines.slice(-10)) {
  const msg = JSON.parse(line) as {
    sentAt: string;
    category: string;
    to: string;
    subject: string;
    text: string;
  };
  console.log(`[${msg.sentAt}] (${msg.category}) To: ${msg.to}`);
  console.log(`Subject: ${msg.subject}`);
  console.log(msg.text);
  console.log("------------------------------------------------------------");
}
