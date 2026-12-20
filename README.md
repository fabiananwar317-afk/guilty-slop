# GuiltySlop V1

<img src="assets/GuiltySlop.svg" alt="GuiltySlop artwork" width="320">

```text
██████╗ ██╗   ██╗██╗██╗  ████████╗██╗   ██╗   ███████╗██╗      ██████╗ ██████╗
██╔════╝ ██║   ██║██║██║  ╚══██╔══╝╚██╗ ██╔╝██╗██╔════╝██║     ██╔═══██╗██╔══██╗
██║  ███╗██║   ██║██║██║     ██║    ╚████╔╝ ╚═╝███████╗██║     ██║   ██║██████╔╝
██║   ██║██║   ██║██║██║     ██║     ╚██╔╝  ▄█╗╚════██║██║     ██║   ██║██╔═══╝
╚██████╔╝╚██████╔╝██║███████╗██║      ██║   ▀═╝███████║███████╗╚██████╔╝██║
 ╚═════╝  ╚═════╝ ╚═╝╚══════╝╚═╝      ╚═╝      ╚══════╝╚══════╝ ╚═════╝ ╚═╝
```

**Guilty until proven otherwise.**  
Trust is earned, not generated.

GuiltySlop bundles seven independent [Agent Skills](https://agentskills.io/specification) and a Node.js installer with no runtime dependencies. Each skill contains a short workflow and a reference for harder cases. Install only the ones you use.

**Version `1.0.0-alpha.1`** is available from source. This alpha is unpublished on npm.

## Install from source

Download and extract the source or clone the repository. Use Node.js 22 or newer. From the GuiltySlop directory, check the version and launch the installer.

```sh
node cli/index.js --version
node cli/index.js
```

Choose skills by number or enter `all`. Select the agent, scope and activation mode, then review the paths before confirming. Press Enter at the confirmation prompt to cancel. Start a fresh agent session after installing.

**Project scope uses your current directory.** To install into a different project, open a terminal in that project and point Node at the checkout. For example, if the two directories are siblings, preview the changes and then run the same command without `--dry-run`.

```sh
node ../GuiltySlop/cli/index.js install --skill guiltycode --agent codex --scope project --mode smart --dry-run
```

Global scope uses your home directory. Set `NO_COLOR` to disable terminal colors. Narrow terminals and terminals without detected Unicode support use the compact `GUILTY:SLOP` wordmark.

## CLI commands

Run these examples from the GuiltySlop checkout or adjust the script path for your target project. Commands with `--yes` apply changes immediately.

```sh
node cli/index.js --help
node cli/index.js --version
node cli/index.js install --all --mode smart --agent codex --scope project --dry-run
node cli/index.js install --skill guiltycode --mode smart --agent codex --scope project --yes
node cli/index.js status --agent codex --scope project
node cli/index.js config --mode minimal --agent codex --scope project --yes
node cli/index.js list --agent codex --scope project
node cli/index.js update --all --agent codex --scope project --yes
node cli/index.js uninstall --skill guiltycode --agent codex --scope project --yes
```

Repeat `--skill` or use `--all` for skill changes. Scripts must specify `--agent` and `--scope`. For writes, use `--dry-run` to preview or `--yes` (`-y`) to approve the plan, including the mode. A scripted install defaults to Smart for a new target and retains its saved mode on subsequent installs. Use `-h` for help and `-v` for the version.

## Smart Activation and other modes

GuiltySlop Core is a managed section in the agent's instructions. Smart uses Core alone for trivial edits and starts with one matching skill for specialized work. It reuses existing checks and adds another skill only for a separate need or an explicit request. For example, GuiltyUI covers a checkout redesign and its routine interaction checks.

| Mode                  | Persistent guidance                                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `smart` (recommended) | GuiltySlop Core covers engineering essentials and concise replies. It points to relevant installed skills, with independent review on request. |
| `minimal`             | Keep only essential coding and communication rules. Request specialized workflows explicitly.                                                  |
| `manual`              | Remove the managed Core and keep the skill files. Native implicit discovery can still occur.                                                   |
| `full`                | Use Smart routing and allow proactive independent review for genuinely high-risk work.                                                         |

Use `config --mode MODE` to switch without reinstalling. `list` shows skill files and versions. `status` also checks the activation mode and Core state. You can request an installed skill explicitly in any mode, subject to host rules.

## Supported agent targets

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

### Alpha limitations

- The installer targets the paths above. Each host and model decides which instructions to load and can also read another agent's project instructions. Live routing across these hosts remains unverified.
- Custom global profiles are unsupported. A new global install with a nondefault `CODEX_HOME`, `CLAUDE_CONFIG_DIR` or `COPILOT_HOME` for the selected agent falls back to default skill paths only.
- GuiltyPrompt compresses text on request. It cannot change input already sent to an API.

### How changes are protected

- `install` skips managed copies. `update` replaces them with this checkout's bundled version, even if it is older. No network lookup runs. Update and uninstall skip absent skills.
- Each installed folder has a `.guiltyslop.json` receipt with a SHA-256 digest. Unmanaged folders, invalid receipts, modified trees and unsafe links block changes. Review and back up local work separately before resolving conflicts. Keep other installers' copies under their original manager.
- An activation receipt named `.guiltyslop-core.json` beside the skills directory tracks modes and managed section hashes. Keep it with the installation. The CLI preserves surrounding UTF-8 text. Review changed sections before using `--replace-modified` with confirmation. Malformed or duplicate markers require manual repair. The last uninstall removes managed instructions.
- The CLI rechecks the preview under a lock and attempts rollback on failure. If interrupted, check `status` and inspect `.guiltyslop-lock` inside the skills directory. Preserve any `previous-*` backups before clearing a stale lock. Never clear an active lock.

## Choose a skill

| Skill                                        | Use it to                                                                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [GuiltyCode](skills/guiltycode/SKILL.md)     | Trace a defect to its owner, implement the fix and prevent recurrence.                                                  |
| [GuiltyPrompt](skills/guiltyprompt/SKILL.md) | Shorten prompts and replies while retaining exact constraints. Modes include light, balanced, strict, compress and off. |
| [GuiltyUI](skills/guiltyui/SKILL.md)         | Translate a brief into a working, responsive and accessible flow.                                                       |
| [GuiltyProof](skills/guiltyproof/SKILL.md)   | Test the highest-risk claims and distinguish evidence from gaps.                                                        |
| [GuiltyPerf](skills/guiltyperf/SKILL.md)     | Profile a workload and compare the result with a baseline.                                                              |
| [GuiltyReview](skills/guiltyreview/SKILL.md) | Review changes independently and rank defects by impact.                                                                |
| [GuiltyWrite](skills/guiltywrite/SKILL.md)   | Edit technical writing, labels, errors and comments for their readers.                                                  |

Use the host's skill picker or invocation syntax. These examples use Codex-style mentions.

```text
$guiltyreview Check the staged diff for lost writes during retries.
$guiltycode $guiltyprompt Fix the duplicate save. Keep the reply brief.
$guiltycode $guiltyprompt $guiltyui Make checkout errors recoverable on mobile.
$guiltyperf $guiltyproof Measure search latency and verify the same results after optimization.
```

The host controls activation. Combined skills share relevant evidence and the user's testing budget. By default, group checks into at most two rounds and disclose any unresolved failures.

## Illustrative before-and-after showcase

The first FORMA layout pairs a gallery image with a palette switcher. The second gives visitors controls to browse featured projects and places the project name and location below the photograph. This design exercise illustrates two approaches to the same page. It was not a controlled benchmark.

![FORMA before and after. A dark layout with a gradient headline and project card appears beside a light layout with a serif headline and a large courtyard image.](assets/comparison.png)

## Engineering philosophy

Prevent mistakes in the API first. Use types, lint and focused tests to catch regressions. Check runtime behavior and reserve formal methods for risks that warrant them. Keep prose for decisions that code cannot enforce. Improve the patterns future contributors will copy, and prove the local workflow before automating it.

Run `npm test` for the full suite or `npm run validate` for metadata, references and an offline package smoke test. Tests use temporary projects and temporary home directories.

## License

Released under the [MIT License](LICENSE).
