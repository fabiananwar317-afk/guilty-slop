import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const { version } = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url)));
export const bundle = fileURLToPath(new URL("../../skills/", import.meta.url));
export const names = ["GuiltyCode", "GuiltyPrompt", "GuiltyUI", "GuiltyProof", "GuiltyPerf", "GuiltyReview", "GuiltyWrite"];
export const skills = names.map((name) => name.toLowerCase());
export const agents = ["codex", "claude-code", "cursor", "copilot"];
export const scopes = ["project", "global"];

export function destination(agent, scope) {
  if (!agents.includes(agent) || !scopes.includes(scope)) throw new Error("Invalid agent or scope");
  const base = scope === "project" ? process.cwd() : homedir();
  const directory = agent === "claude-code" ? ".claude" : ".agents";
  return { agent, scope, base, directory, root: join(base, directory, "skills") };
}
