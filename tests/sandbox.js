import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const repo = fileURLToPath(new URL('../', import.meta.url))

export function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), 'guiltyslop-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const home = join(dir, 'home')
  const cwd = join(dir, 'test project')
  mkdirSync(home)
  mkdirSync(cwd)
  const env = { ...process.env, HOME: home, USERPROFILE: home, NO_COLOR: '1' }
  delete env.FORCE_COLOR
  for (const key of ['CODEX_HOME', 'COPILOT_HOME', 'CLAUDE_CONFIG_DIR']) delete env[key]

  function execute(args, status = 0, workingDir = cwd) {
    const result = spawnSync(process.execPath, args, {
      cwd: workingDir, env, encoding: 'utf8', timeout: 30000, windowsHide: true
    })
    if (result.error) throw result.error
    assert.equal(result.status, status, result.stderr + result.stdout)
    return status === 0 ? result.stdout : result.stdout + result.stderr
  }
  function cli(args, status, source = repo) {
    return execute([join(source, 'cli', 'index.js'), ...args], status)
  }
  return { dir, home, cwd, execute, cli, root: join(cwd, '.agents', 'skills') }
}
