<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/fabiananwar317-afk/guilty-slop/main/assets/guiltyslop-dark.png">
    <img src="https://raw.githubusercontent.com/fabiananwar317-afk/guilty-slop/main/assets/guiltyslop-light.png" alt="GuiltySlop" width="100%">
  </picture>
</p>

<p align="center"><strong>Guilty until proven otherwise.</strong><br>Trust is earned, not generated.</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#before-and-after">Showcase</a> ·
  <a href="#skills">Skills</a> ·
  <a href="#smart-activation">Smart Activation</a> ·
  <a href="#agents">Agents</a> ·
  <a href="#cli">CLI</a> ·
  <a href="#faq">FAQ</a>
</p>

**GuiltySlop** gives your coding agent seven workflows for debugging, prompts, UI, verification, performance, code review and writing. When a fix looks finished, ask your agent to reproduce the original failure and show what changed.

Run this in your project folder with [Node.js 22+](https://nodejs.org/en/download) and npm.

```sh
npx guiltyslop
```

Choose your skills, agent and scope. Press Enter for **Smart** on a new install. Review the file paths and type `y` to confirm. Start a fresh agent session in the project.

[View on npm](https://www.npmjs.com/package/guiltyslop) · [1.0.0-alpha.1](https://www.npmjs.com/package/guiltyslop/v/1.0.0-alpha.1) · Zero runtime dependencies · [MIT](LICENSE)

## Before and after

![FORMA architecture website. The original dark page has a color switcher. The redesign puts the project photograph and gallery controls first.](https://raw.githubusercontent.com/fabiananwar317-afk/guilty-slop/main/assets/comparison.png)

The old button changes the color palette. The new controls let visitors browse projects, with a name and location for each photo.

*Illustrative showcase. This design exercise was not a controlled benchmark.*

## Install

### Choose your environment

Run the installer where your coding agent reads project files. You can use the terminal built into your editor. No Git checkout is required for the npm installer.

| Environment | Where to run it | Command |
| --- | --- | --- |
| Windows | PowerShell or Command Prompt | `npx.cmd guiltyslop` |
| macOS | Terminal | `npx guiltyslop` |
| Linux | Your terminal | `npx guiltyslop` |
| Windows with WSL | The Linux shell where your agent runs | `npx guiltyslop` |
| SSH, dev container or cloud workspace | The remote project's terminal | `npx guiltyslop` |

Check `node --version` and `npm --version` in that same terminal. On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks scripts. On a phone or tablet, open a remote development terminal with Node.js and your agent. A chat app alone cannot run the installer.

### Choose your agent

The interactive installer configures **one agent per run**. Enter skill numbers separated by spaces or type `all`. Choose **Project** for this folder or **Global** for your user account in that environment. Repeat for another agent if needed. Pressing Enter at the final confirmation cancels.

To go straight to the preview for all seven skills, use the command for your agent. Each command requests **Smart** in the current project and asks before writing.

#### Codex

```sh
npx guiltyslop install --all --agent codex --scope project --mode smart
```

Start a new session and type `$` to open the skill picker. Try `$guiltycode Find out why a double click creates two bookings.`

#### Claude Code

```sh
npx guiltyslop install --all --agent claude-code --scope project --mode smart
```

Start a new session and try `/guiltyui Make the booking form usable with a keyboard.`

#### Cursor

```sh
npx guiltyslop install --all --agent cursor --scope project --mode smart
```

Open the project in the Agents Window. Project installs include the Cursor rule for Smart Activation. Global installs provide skill files only.

#### GitHub Copilot CLI

```sh
npx guiltyslop install --all --agent copilot --scope project --mode smart
```

Start Copilot CLI in the project. Check the [instruction paths](#agents) if other rules affect which skills it uses.

<details>
<summary>Preview changes, install a single skill or change scope</summary>

Add `--dry-run` to preview without writing. Replace `--all` with one or more `--skill` flags to narrow the selection. Replace `project` with `global` to install for your account.

```sh
npx guiltyslop install --skill guiltyui --agent codex --scope project --mode smart --dry-run
```

Remove `--dry-run` to review the plan and confirm in an interactive terminal.

</details>

### Other agents via Skills CLI

For agents such as **Gemini CLI, OpenCode, Windsurf and Cline**, use the third-party [Skills CLI](https://github.com/vercel-labs/skills). Select your agent and skills when prompted.

```sh
npx skills add fabiananwar317-afk/guilty-slop
```

These examples target one agent at a time. Check the [Skills CLI agent list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) for other targets.

| Agent | Install one skill |
| --- | --- |
| Gemini CLI | `npx skills add fabiananwar317-afk/guilty-slop --skill guiltycode -a gemini-cli` |
| OpenCode | `npx skills add fabiananwar317-afk/guilty-slop --skill guiltyproof -a opencode` |
| Windsurf | `npx skills add fabiananwar317-afk/guilty-slop --skill guiltyui -a windsurf` |
| Cline | `npx skills add fabiananwar317-afk/guilty-slop --skill guiltyreview -a cline` |

**Skills CLI installs skill files only.** Your agent handles discovery and invocation. GuiltySlop Core, Smart Activation and installation receipts require the built-in installer. Use the same installer for updates and removal. Avoid managing the same skill folder with both tools.

<details>
<summary>Run the GuiltySlop installer directly from GitHub</summary>

With Git and npm 12, run the current repository version with a one-time permission for this Git source.

```sh
npx --allow-git=root github:fabiananwar317-afk/guilty-slop
```

</details>

## Skills

In Codex, type `$` and pick a skill. In Claude Code, use the slash menu. For other agents, check the host's skill picker.

| Skill | When to use it | Try in Codex |
| --- | --- | --- |
| [GuiltyCode](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltycode/SKILL.md) | Trace a defect, fix the cause and guard against recurrence. | `$guiltycode Fix the stale project title after switching photos.` |
| [GuiltyPrompt](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltyprompt/SKILL.md) | Shorten a prompt or reply while keeping constraints intact. | `$guiltyprompt Compress this brief. Keep all acceptance criteria.` |
| [GuiltyUI](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltyui/SKILL.md) | Design responsive layouts and accessible interactions. | `$guiltyui Adapt this gallery to narrow screens.` |
| [GuiltyProof](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltyproof/SKILL.md) | Check a claim against a real user path and report gaps. | `$guiltyproof Verify that each title opens the selected project.` |
| [GuiltyPerf](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltyperf/SKILL.md) | Measure a baseline and repeat the same workload after a change. | `$guiltyperf Measure image transfer size and reduce it.` |
| [GuiltyReview](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltyreview/SKILL.md) | Independently review a change and rank risks by impact. | `$guiltyreview Review the gallery diff for broken links.` |
| [GuiltyWrite](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/skills/guiltywrite/SKILL.md) | Make copy, errors and documentation easier to act on. | `$guiltywrite Rewrite this button label to describe what opens.` |

You can combine skills when the task needs both. For example, `$guiltyperf $guiltyproof Measure search latency and verify that results stay identical.` The skills share a verification budget. GuiltyPrompt supports `light`, `balanced`, `strict`, `compress` and `off`.

## Smart Activation

With Smart enabled, describe the task in your own words.

```text
Make the project gallery easier to navigate on a phone.
```

When GuiltyUI is installed, Core guides the agent toward it for this request. A typo can stay with Core alone. The agent can add another skill for a distinct need, reuse checks and open references as needed. Explicit requests take priority. The host decides which instructions it actually loads.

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

Run the installer with a subcommand. These examples target the project you are in.

```sh
npx guiltyslop --help
npx guiltyslop --version
npx guiltyslop list --agent codex --scope project
npx guiltyslop status --agent codex --scope project
npx guiltyslop config --agent codex --scope project --mode manual
npx guiltyslop update --all --agent codex --scope project
npx guiltyslop uninstall --skill guiltyui --agent codex --scope project
```

`list` shows skill versions. `status` also checks Core. `config` changes the mode for the entire agent and scope. Replace `project` with `global` to target your account.

For automation, specify the agent, scope and selection or mode. Use `--dry-run` to preview. Use `--yes` **after** the subcommand only when you intend to approve the changes. A scripted install keeps the existing mode or defaults to Smart for a new target.

<details>
<summary>Install the CLI once for a shorter command</summary>

If you prefer a persistent CLI on your PATH, install the CLI once:

```sh
npm install --global guiltyslop
guiltyslop
```

Installing the CLI only makes the command available. The installer still asks where to put the skills. Run `guiltyslop status --agent codex --scope project` to inspect them. Refresh the CLI with the same npm command before running `guiltyslop update`. Remove the CLI with `npm uninstall --global guiltyslop` after uninstalling any skills you no longer want.

</details>

## FAQ

### Can I use just one skill?

Yes. Select one in the installer or specify `--skill`. Each skill has a short workflow and a separate reference. See the [skills table](#skills) for examples.

### Why doesn't my agent see the skill?

Start a new session in the target project. Check the agent, scope and paths with `status`. For a Skills CLI installation, check the host's picker instead. Instruction precedence, profile settings and host support can affect discovery.

### Which command should I use?

`npx guiltyslop` runs the GuiltySlop installer from the npm registry. Use `npx guiltyslop@1.0.0-alpha.1` to request this exact release. The GitHub command uses the repository version. The separate `npx skills` command runs the third-party Skills CLI.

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

[MIT](https://github.com/fabiananwar317-afk/guilty-slop/blob/main/LICENSE) © 2026 Fabian.
