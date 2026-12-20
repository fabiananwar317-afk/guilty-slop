# GuiltySlop

```text
██████╗ ██╗   ██╗██╗██╗  ████████╗██╗   ██╗   ███████╗██╗      ██████╗ ██████╗
██╔════╝ ██║   ██║██║██║  ╚══██╔══╝╚██╗ ██╔╝██╗██╔════╝██║     ██╔═══██╗██╔══██╗
██║  ███╗██║   ██║██║██║     ██║    ╚████╔╝ ╚═╝███████╗██║     ██║   ██║██████╔╝
██║   ██║██║   ██║██║██║     ██║     ╚██╔╝  ▄█╗╚════██║██║     ██║   ██║██╔═══╝
╚██████╔╝╚██████╔╝██║███████╗██║      ██║   ▀═╝███████║███████╗╚██████╔╝██║
 ╚═════╝  ╚═════╝ ╚═╝╚══════╝╚═╝      ╚═╝      ╚══════╝╚══════╝ ╚═════╝ ╚═╝
```

<p align="center"><strong>Guilty until proven otherwise.</strong><br>Trust is earned, not generated.</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#before-and-after">Before and after</a> ·
  <a href="#skills">Skills</a> ·
  <a href="#smart-activation">Smart Activation</a> ·
  <a href="#agents">Agents</a> ·
  <a href="#cli">CLI</a> ·
  <a href="#faq">FAQ</a>
</p>

Give your coding agent a workflow for the task at hand. GuiltySlop includes seven independent [Agent Skills](https://agentskills.io/specification) for debugging, prompts, UI design, verification, performance, code review and writing.

**Run the installer from your project folder.** You need Node.js 22+, npm and Git. No manual download or checkout required.

```sh
npx --allow-git=root github:fabiananwar317-afk/guilty-slop
```

<p align="center">v1.0.0-alpha.1 · Zero runtime dependencies · <a href="LICENSE">MIT</a></p>

## Before and after

![FORMA architecture website. The original dark page has a color switcher. The redesign puts the project photograph and gallery controls first.](assets/comparison.png)

The old button changes the color palette. The new controls let visitors browse projects, with a name and location for each photo.

*Illustrative showcase. This design exercise was not a controlled benchmark.*

## Install

Choose **one** of these routes for each project or global installation.

### 1. Guided installer with Smart Activation

Open a terminal in the project you want to work on and run the command above. If npm asks to fetch the installer, check the repository name before accepting.

1. Enter skill numbers separated by spaces, or type `all`.
2. Choose your agent and either **Project** for the current folder or **Global** for your account.
3. Press Enter for **Smart** or choose another [mode](#smart-activation).
4. Review the paths and enter `y` to apply. Pressing Enter at this prompt cancels.
5. Start a fresh agent session and [try a skill](#skills).

The command runs the CLI from GitHub. The npm 12 flag `--allow-git=root` permits the direct Git source for this invocation. It leaves your npm configuration unchanged. On older npm versions that already allow Git sources, the shorter command is:

```sh
npx github:fabiananwar317-afk/guilty-slop
```

<details>
<summary>Preview a Codex project install, or use the installer without Git</summary>

Preview all seven skills and Smart Activation without changing the project:

```sh
npx --allow-git=root github:fabiananwar317-afk/guilty-slop install --all --agent codex --scope project --mode smart --dry-run
```

Remove `--dry-run` to review and confirm in an interactive terminal. To select specific skills, replace `--all` with one or more flags such as `--skill guiltycode --skill guiltyui`.

If Git is unavailable, npm 12 can fetch the GitHub archive directly over HTTPS:

```sh
npx --allow-remote=root https://codeload.github.com/fabiananwar317-afk/guilty-slop/tar.gz/main
```

</details>

### 2. Skills CLI

Prefer the [Skills CLI](https://github.com/vercel-labs/skills)? Choose your skills and agents in its picker.

```sh
npx skills add fabiananwar317-afk/guilty-slop
```

To install just GuiltyUI for Codex:

```sh
npx skills add fabiananwar317-afk/guilty-slop --skill guiltyui -a codex
```

This route installs the skill files. Your agent handles discovery. GuiltySlop Core, activation modes and installer receipts are available through the guided installer. Use the same tool for updates and removal.

## Skills

In **Codex**, type `$`, choose the installed skill, then describe the task. In **Claude Code**, type `/` and choose the skill by name. Other agents may use a different picker.

**Codex**

```text
$guiltycode Fix the duplicate reservation when I click twice. Add a regression test.
```

**Claude Code**

```text
/guiltyui Make the gallery usable on a phone and with a keyboard.
```

| Skill | When to use it | Try in Codex |
| --- | --- | --- |
| [GuiltyCode](skills/guiltycode/SKILL.md) | Trace a defect, fix the cause and guard against recurrence. | `$guiltycode Fix the stale project title after switching photos.` |
| [GuiltyPrompt](skills/guiltyprompt/SKILL.md) | Shorten a prompt or reply while keeping constraints intact. | `$guiltyprompt Compress this brief. Keep all acceptance criteria.` |
| [GuiltyUI](skills/guiltyui/SKILL.md) | Design responsive layouts and accessible interactions. | `$guiltyui Adapt this gallery to narrow screens.` |
| [GuiltyProof](skills/guiltyproof/SKILL.md) | Check a claim against a real user path and report gaps. | `$guiltyproof Verify that each title opens the selected project.` |
| [GuiltyPerf](skills/guiltyperf/SKILL.md) | Measure a baseline and repeat the same workload after a change. | `$guiltyperf Measure image transfer size and reduce it.` |
| [GuiltyReview](skills/guiltyreview/SKILL.md) | Independently review a change and rank risks by impact. | `$guiltyreview Review the gallery diff for broken links.` |
| [GuiltyWrite](skills/guiltywrite/SKILL.md) | Make copy, errors and documentation easier to act on. | `$guiltywrite Rewrite this button label to describe what opens.` |

You can combine skills when the task needs both. For example, `$guiltyperf $guiltyproof Measure search latency and verify that results stay identical.` The skills share a verification budget. GuiltyPrompt supports `light`, `balanced`, `strict`, `compress` and `off`.

## Smart Activation

With Smart enabled, describe your task normally:

```text
Make the project gallery easier to navigate on a phone.
```

GuiltySlop Core directs the agent to start with GuiltyUI if installed. A typo can stay with Core alone. The agent can add another skill for a distinct need, reuse checks and open references as needed. Explicit requests take priority. The host decides which instructions it actually loads.

| Mode | What the installer writes |
| --- | --- |
| `smart` (default) | Core and routing for installed skills. Ask for an independent review when you want one. |
| `minimal` | Essential guidance only. Request specialized workflows explicitly. |
| `manual` | Skill files only. Removes the managed Core section. The host may still discover skills by description. |
| `full` | Smart routing plus proactive independent review for high-risk work. |

## Agents

| Agent                                                                                   | CLI value     | Project directory | Global directory   |
| --------------------------------------------------------------------------------------- | ------------- | ----------------- | ------------------ |
| [Codex](https://developers.openai.com/codex/skills/)                                    | `codex`       | `.agents/skills`  | `~/.agents/skills` |
| [Cursor](https://cursor.com/docs/context/skills)                                        | `cursor`      | `.agents/skills`  | `~/.agents/skills` |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | `copilot`     | `.agents/skills`  | `~/.agents/skills` |
| [Claude Code](https://code.claude.com/docs/en/skills)                                   | `claude-code` | `.claude/skills`  | `~/.claude/skills` |

Agents sharing a directory see the same skills. Adding or removing one updates routes for configured targets sharing that scope. The CLI manages these default instruction locations.

- [Codex](https://developers.openai.com/codex/guides/agents-md/) reads `AGENTS.md` or `~/.codex/AGENTS.md`. A same-directory `AGENTS.override.md` takes priority. Nearer files and size limits can affect loading.
- [Claude Code](https://code.claude.com/docs/en/memory) uses an unconditional project rule at `.claude/rules/guiltyslop.md` or `~/.claude/CLAUDE.md`. Settings can exclude sources.
- [Cursor](https://cursor.com/docs/context/rules) uses `.cursor/rules/guiltyslop.mdc` in the Agents Window. Team rules take priority. Global installs provide skills only because User Rules use the settings UI.
- [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/add-custom-instructions) uses `.github/copilot-instructions.md` or `~/.copilot/copilot-instructions.md`. It can combine several files without fixed precedence.

## CLI

Use the same GitHub command followed by a subcommand. These examples target the project you are in.

```sh
npx --allow-git=root github:fabiananwar317-afk/guilty-slop --help
npx --allow-git=root github:fabiananwar317-afk/guilty-slop --version
npx --allow-git=root github:fabiananwar317-afk/guilty-slop list --agent codex --scope project
npx --allow-git=root github:fabiananwar317-afk/guilty-slop status --agent codex --scope project
npx --allow-git=root github:fabiananwar317-afk/guilty-slop config --agent codex --scope project --mode manual
npx --allow-git=root github:fabiananwar317-afk/guilty-slop update --all --agent codex --scope project
npx --allow-git=root github:fabiananwar317-afk/guilty-slop uninstall --skill guiltyui --agent codex --scope project
```

`list` shows skill versions. `status` also checks Core. `config` changes the mode for the entire agent and scope. Replace `project` with `global` to target your account.

For automation, specify the agent, scope and selection or mode. Use `--dry-run` to preview. Use `--yes` **after** the subcommand only when you intend to approve the changes. A scripted install keeps the existing mode or defaults to Smart for a new target.

<details>
<summary>Install the CLI once for a shorter command</summary>

If you prefer a persistent CLI on your PATH, npm can install it from GitHub:

```sh
npm install --global --allow-git=root github:fabiananwar317-afk/guilty-slop
guiltyslop
```

Installing the CLI only makes the command available. The installer still asks where to put the skills. Run `guiltyslop status --agent codex --scope project` to inspect them. Refresh the CLI with the same npm command before running `guiltyslop update`. Remove the CLI with `npm uninstall --global guiltyslop` after uninstalling any skills you no longer want.

</details>

## FAQ

### Can I use just one skill?

Yes. Select one in the installer or specify `--skill`. Each skill has a short workflow and a separate reference. The seven names in the [skills table](#skills) are the available commands.

### Why doesn't my agent see the skill?

Start a new session in the target project. Check the agent, scope and paths with `status`. For a Skills CLI installation, check the host's picker instead. Instruction precedence, profile settings and host support can affect discovery.

### Is the alpha on npm?

The commands above fetch GuiltySlop from GitHub. This alpha is not published on the npm registry. The separate `npx skills` command runs the third-party Skills CLI.

### What happens to my local changes?

- `install` skips managed copies. `update` replaces them with the version bundled with the running CLI, even if it is older. The CLI itself does not check for newer releases. Update and uninstall skip absent skills.
- Each installed folder has a `.guiltyslop.json` receipt with a SHA-256 digest. Unmanaged folders, invalid receipts, modified trees and unsafe links block changes. Review and back up local work separately before resolving conflicts. Keep other installers' copies under their original manager.
- An activation receipt named `.guiltyslop-core.json` beside the skills directory tracks modes and managed section hashes. Keep it with the installation. The CLI preserves surrounding UTF-8 text. Review changed sections before using `--replace-modified` with confirmation. Malformed or duplicate markers require manual repair. The last uninstall removes managed instructions.
- The CLI rechecks the preview under a lock and attempts rollback on failure. If interrupted, check `status` and inspect `.guiltyslop-lock` inside the skills directory. Preserve any `previous-*` backups before clearing a stale lock. Never clear an active lock.

### Alpha limitations

- The installer targets the paths above. Each host and model decides which instructions to load and can also read another agent's project instructions. Live routing across these hosts remains unverified.
- Custom global profiles are unsupported. A new global install with a nondefault `CODEX_HOME`, `CLAUDE_CONFIG_DIR` or `COPILOT_HOME` for the selected agent falls back to default skill paths only.
- GuiltyPrompt compresses text on request. It cannot change input already sent to an API.

## Engineering philosophy

Trace the failure to the first broken rule. Put the guard where every caller crosses it, then test the failing case and a valid case. Share evidence across skills and group verification into at most two rounds unless the user sets another budget. Report what remains unverified.

## Development

From a local checkout, run `node cli/index.js --help`, `npm test` for the full suite or `npm run validate` for metadata, references and an offline package smoke test. The installer uses Node.js built-ins.

## Acknowledgements

- Lauren Tan's [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g) inspired the focus on engineering guardrails.
- [Anti Slop](https://github.com/miqdadbadjuber/anti-slop) by miqdadbadjuber influenced the focused skill workflows and installation experience.
- [Caveman](https://github.com/juliusbrussee/caveman) by juliusbrussee influenced the concise communication guidance.

## License

[MIT](LICENSE) © 2026 Fabian.
