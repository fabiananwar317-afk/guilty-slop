#!/usr/bin/env node
import { parseArgs } from "node:util";
import { createInterface } from "node:readline/promises";
import { stdin, stdout, stderr } from "node:process";
import { agents, destination, names, scopes, skills, version } from "./lib/catalog.js";
import { apply, preview } from "./lib/installer.js";
import { modes } from "./lib/core.js";

const wordmark = `██████╗ ██╗   ██╗██╗██╗  ████████╗██╗   ██╗   ███████╗██╗      ██████╗ ██████╗
██╔════╝ ██║   ██║██║██║  ╚══██╔══╝╚██╗ ██╔╝██╗██╔════╝██║     ██╔═══██╗██╔══██╗
██║  ███╗██║   ██║██║██║     ██║    ╚████╔╝ ╚═╝███████╗██║     ██║   ██║██████╔╝
██║   ██║██║   ██║██║██║     ██║     ╚██╔╝  ▄█╗╚════██║██║     ██║   ██║██╔═══╝
╚██████╔╝╚██████╔╝██║███████╗██║      ██║   ▀═╝███████║███████╗╚██████╔╝██║
 ╚═════╝  ╚═════╝ ╚═╝╚══════╝╚═╝      ╚═╝      ╚══════╝╚══════╝ ╚═════╝ ╚═╝`.split("\n");
const motto = "Trust is earned, not generated.";
const interactive = stdin.isTTY && stdout.isTTY;
const { TERM, TERM_PROGRAM, WT_SESSION, LC_ALL, LC_CTYPE, LANG } = process.env;
const locale = LC_ALL || LC_CTYPE || LANG;
const modernTerminal = WT_SESSION || TERM_PROGRAM === "vscode" || TERM?.startsWith("xterm");
const unicode = TERM !== "dumb" && (locale ? /utf-?8/i.test(locale) : process.platform !== "win32" || modernTerminal);
const depth = interactive && TERM !== "dumb" && !("NO_COLOR" in process.env) ? stdout.getColorDepth() : 1;
const colors = {
  bright: depth >= 24 ? "38;2;247;244;238" : "97",
  accent: depth >= 24 ? "38;2;230;57;70" : depth >= 8 ? "38;5;203" : "91",
  muted: "90",
  success: "32",
  warning: "33",
  error: "31",
};

function paint(text, tone) {
  return depth >= 4 && tone ? `\x1b[${colors[tone]}m${text}\x1b[0m` : text;
}

function line(text, tone, stream = stdout) {
  const width = interactive && stream.isTTY && stream.columns;
  function write(row) {
    const styled = stream.isTTY ? paint(row, tone) : row;
    stream.write(styled + "\n");
  }
  if (width > 1) {
    while (text.length > width) {
      const space = text.lastIndexOf(" ", width);
      let end = space > 0 ? space : width;
      if (/[\uD800-\uDBFF]/.test(text[end - 1])) end--;
      write(text.slice(0, end));
      text = text.slice(end + (space > 0 ? 1 : 0));
    }
  }
  write(text);
}

function welcome() {
  if (unicode && wordmark.every((row) => row.length <= stdout.columns)) {
    const colon = wordmark[3].indexOf("▄");
    for (const row of wordmark) {
      console.log(paint(row.slice(0, colon), "bright") + paint(row.slice(colon), "accent"));
    }
  } else if (stdout.columns && stdout.columns < 11) {
    line("GUILTY", "bright");
    line(":SLOP", "accent");
  } else {
    console.log(paint("GUILTY", "bright") + paint(":SLOP", "accent"));
  }
  console.log();
  line("Guilty until proven otherwise.", "muted");
  line(motto);
  line(`v${version}`, "muted");
  console.log();
}

function menu(title, options) {
  line(title, "bright");
  options.forEach((option, i) => line(`  [${i + 1}] ${option}`));
}

const usage = `GuiltySlop V1   ${version}
Guilty until proven otherwise.

Usage: guiltyslop [install|update|uninstall|list|config|status] [options]
Without a command, start installation. Update uses the bundled version.

  --skill NAME      Select one skill. Repeat for multiple skills.
  --all             Select all seven skills (default for list).
  --agent NAME      ${agents.join(", ")}
  --scope SCOPE     project (current directory) or global (home directory)
  --mode MODE       ${modes.join(", ")} (install or config)
  --replace-modified  Approve changes to an edited Core section only
  --dry-run         Preview without writing
  -y, --yes         Confirm changes without prompting
  -v, --version     Print the package version
  -h, --help        Show help

Skills: ${skills.join(", ")}
Smart is the recommended installation default. --yes approves the displayed mode.
Use config to change modes without reinstalling. Use status to inspect integration.
Scripts require agent and scope. For changes add --yes or --dry-run.
Example: guiltyslop install --agent codex --scope project --skill guiltycode --yes`;

function select(values, choices, multiple = false) {
  const selected = values.map((token) => {
    const value = /^[1-9]$/.test(token) ? choices[Number(token) - 1] : token;
    if (!choices.includes(value)) throw new Error(`Choose from ${choices.join(", ")}`);
    return value;
  });
  if (!selected.length || (!multiple && selected.length !== 1)) throw new Error("Invalid selection");
  return [...new Set(selected)];
}

async function run() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      skill: { type: "string", multiple: true },
      all: { type: "boolean" },
      agent: { type: "string" },
      scope: { type: "string" },
      mode: { type: "string" },
      "replace-modified": { type: "boolean" },
      "dry-run": { type: "boolean" },
      yes: { type: "boolean", short: "y" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
  if (values.help) return console.log(usage);
  if (values.version) return console.log(version);
  const [action = "install"] = positionals;
  if (positionals.length > 1 || !["install", "update", "uninstall", "list", "config", "status"].includes(action)) {
    throw new Error("Expected install, update, uninstall, list, config or status. See --help.");
  }
  if (values.all && values.skill) throw new Error("Choose --all or --skill");
  const listing = action === "list" || action === "status";
  const configure = action === "config";
  const chooseMode = action === "install" || configure;
  const chooseSkills = !listing && !configure;
  if (values.mode !== undefined && (!chooseMode || !modes.includes(values.mode))) {
    throw new Error("Use --mode smart, minimal, manual or full with install or config.");
  }
  if ((configure || action === "status") && (values.skill || values.all)) {
    throw new Error("Config and status apply to the entire agent and scope.");
  }
  if (listing && values["replace-modified"]) throw new Error("Read-only commands cannot replace instructions.");
  const dry = values["dry-run"];
  const confirm = !listing && !dry && !values.yes;
  const missing = !values.agent || !values.scope || (configure && !values.mode) || (chooseSkills && !values.all && !values.skill);
  if (!interactive && (missing || confirm)) {
    throw new Error("Specify --agent, --scope and the required selection or --mode. For changes add --yes or --dry-run. See --help.");
  }
  if (values.skill?.some((name) => !skills.includes(name))) throw new Error(`Expected --skill from ${skills.join(", ")}`);
  if (values.agent !== undefined && !agents.includes(values.agent)) throw new Error(`Expected --agent from ${agents.join(", ")}`);
  if (values.scope !== undefined && !scopes.includes(values.scope)) throw new Error("Expected --scope project or global");

  if (missing || confirm) welcome();
  const rl = missing || confirm ? createInterface({ input: stdin, output: stdout }) : null;
  const cancel = new AbortController();
  rl?.on("SIGINT", () => cancel.abort());
  rl?.on("close", () => cancel.abort());
  async function ask(prompt) {
    if (prompt.length >= stdout.columns) {
      line(prompt.trimEnd(), "accent");
      prompt = "> ";
    }
    const answer = await rl.question(paint(prompt, "accent"), { signal: cancel.signal });
    return answer.trim().toLowerCase();
  }

  async function choose(title, options, choices, fallback = "") {
    menu(title, options);
    const answer = await ask(fallback ? `Mode [${fallback}] > ` : `${title} > `);
    const [value] = select([answer || fallback], choices);
    line(`  ${value}`, "accent");
    console.log();
    return value;
  }

  try {
    let selection = values.skill ? [...new Set(values.skill)] : skills;
    if (chooseSkills && !values.all && !values.skill) {
      menu(`Select skills to ${action}`, names);
      line("Enter numbers separated by spaces or commas, or all.", "muted");
      const answer = await ask("Skills > ");
      if (answer !== "all") selection = select(answer.split(/[,\s]+/), skills, true);
      line(`  ${selection.join(", ")}`, "accent");
      console.log();
    }
    const agent = values.agent ?? (await choose("Agent", ["Codex", "Claude Code", "Cursor", "Copilot"], agents));
    const scope = values.scope ?? (await choose("Scope", ["Project", "Global"], scopes));
    const location = destination(agent, scope);
    let mode = values.mode;
    if (chooseMode && !mode && rl) {
      mode = await choose("Activation mode", ["Smart     Recommended, selective guidance", "Minimal   Essential instructions only", "Manual    Explicit invocation, no Core", "Full      Proactive review for high-risk work"], modes, "1");
    }
    const options = { mode, replace: values["replace-modified"] };
    const plan = preview(location, selection, action, options);
    const { items, changes, messages } = plan;
    line(`${dry ? "Dry run  " : ""}${action}  ${agent}  ${scope}  ${location.root}`, "bright");
    if (location.directory === ".agents") line("Shared by agents that read .agents/skills", "warning");
    for (const { skill, change, detail, current, blocked } of items) {
      const operation = change === "update" ? `update v${current.version} to v${version}` : change;
      const warning = blocked || !["absent", "managed"].includes(current.state);
      const tone = warning ? "warning" : change && "accent";
      line(`  ${skill.padEnd(14)} ${operation ?? detail}`, tone);
    }
    for (const message of messages) {
      const warning = /unavailable|modified|outdated|takes precedence/.test(message);
      line(message, warning ? "warning" : "muted");
    }
    if (action === "status") {
      line("Host discovery and precedence determine actual activation, including in Manual mode.", "muted");
    }
    if (items.some((item) => item.blocked)) throw new Error("Selection contains protected files. No changes made.");
    if (listing || dry || (!changes.length && !items.some((item) => item.change))) return;
    if (confirm && !["y", "yes"].includes(await ask("Apply these changes? [y/N] "))) {
      return line("Cancelled. No changes made.", "warning");
    }
    rl?.close();
    if (interactive) line("Applying changes...", "muted");
    apply(location, selection, action, plan, (message) => line(message, "success"), options);
    if (action === "install") {
      const added = items.filter((item) => item.change === "install").length;
      console.log();
      line("Installation successful.", "success");
      line(`Installed skills: ${plan.installedCount} (${added} new)`);
      line(`Agent: ${agent}   Scope: ${scope}`);
      line(`Activation: ${plan.mode}`, "accent");
      if (!plan.hasCore && plan.mode !== "manual") line("Core unavailable. Skills only.", "warning");
      line("Start a new agent session and select a skill.");
      if (interactive) line(motto, "muted");
    }
  } catch (error) {
    if (error.name !== "AbortError") throw error;
    line("\nCancelled.", "warning");
    process.exitCode = 130;
  } finally {
    rl?.close();
  }
}

run().catch((error) => {
  line(`GuiltySlop: ${error.message}`, "error", stderr);
  process.exitCode = 1;
});
