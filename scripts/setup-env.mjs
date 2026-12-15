// Creates .env for every service/app from its .env.example (only when .env is missing).
// Secrets that must be identical across services are generated ONCE and written everywhere:
//   INTERNAL_JWT_SECRET (all services), JWT_SECRET (gateway + identity).
// Usage: pnpm setup:env
import { randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const secret = () => randomBytes(48).toString("base64url");
const shared = { INTERNAL_JWT_SECRET: secret(), JWT_SECRET: secret() };

const targets = [join(root, "apps", "web")];
const servicesDir = join(root, "services");
for (const name of readdirSync(servicesDir)) targets.push(join(servicesDir, name));

let created = 0;
for (const dir of targets) {
  const example = join(dir, ".env.example");
  const target = join(dir, ".env");
  if (!existsSync(example) || existsSync(target)) continue;
  let text = readFileSync(example, "utf8");
  for (const [key, value] of Object.entries(shared)) {
    text = text.replace(new RegExp(`^${key}=change-me$`, "m"), `${key}=${value}`);
  }
  writeFileSync(target, text);
  created += 1;
  console.log(`created ${target.replace(root, "").replace(/^[\\/]/, "")}`);
}
console.log(created ? `done: ${created} file(s)` : "nothing to do: all .env files already exist");
