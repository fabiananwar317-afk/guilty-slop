import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, linkSync, mkdirSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { agents, skills, version } from '../cli/lib/catalog.js'
import { core } from '../cli/lib/core.js'
import { snapshot, writeChanges } from '../cli/lib/files.js'
import { sandbox } from './sandbox.js'

const target = (agent = 'codex', scope = 'project') => ['--agent', agent, '--scope', scope]
const install = ['install', ...target(), '--skill', 'guiltycode', '--yes']
const config = mode => ['config', ...target(), '--mode', mode, '--yes']
const status = ['status', ...target()]
const uninstall = ['uninstall', ...target(), '--all', '--yes']
const read = path => readFileSync(path, 'utf8')

test('Smart describes representative tasks with selective, installed-only routes', t => {
  const smart = core('smart', skills)
  const minimal = core('minimal', skills)
  assert.match(smart, /Core alone for trivial edits/)
  assert.match(smart, /one matching SKILL\.md/)
  assert.match(smart, /only for a distinct unmet need/)
  assert.match(smart, /individual references only as needed/)
  assert.match(smart, /two grouped rounds unless the user/)
  for (const [id, task] of Object.entries({
    guiltycode: /debugging/, guiltyprompt: /prompt optimization/, guiltyui: /frontend design/,
    guiltyproof: /sync/, guiltyperf: /FPS/, guiltyreview: /only on request/, guiltywrite: /copy/
  })) {
    const line = smart.split('\n').find(line => line.startsWith('- ' + id))
    assert.match(line, task)
    assert.doesNotMatch(minimal, new RegExp(id))
    const single = core('smart', [id])
    for (const other of skills.filter(skill => skill !== id)) assert.ok(!single.includes(other))
  }
  assert.equal(core('manual', skills), '')
  assert.match(core('full', skills), /proactively for genuinely high-risk/)
  assert.ok(minimal.length < smart.length / 2)
  assert.ok(Buffer.byteLength(smart) < 1100)
  t.diagnostic(`Smart body with all skills: ${Buffer.byteLength(smart)} bytes, ${smart.split(/\s+/).length} words. Minimal: ${Buffer.byteLength(minimal)} bytes.`)
})

test('dry runs preview paths, reject invalid modes and require approval', t => {
  const { cli, cwd } = sandbox(t)
  for (const mode of ['smart', 'full', 'minimal', 'manual']) {
    const output = cli([...install, '--mode', mode, '--dry-run'])
    assert.ok(output.includes('Mode ' + mode))
    assert.equal(output.includes('AGENTS.md'), mode !== 'manual')
  }
  assert.match(cli([...install, '--mode', '../other'], 1), /--mode/)
  assert.match(cli(['config', ...target(), '--yes'], 1), /--mode/)
  assert.match(cli(['config', ...target(), '--mode', 'smart'], 1), /--yes/)
  assert.match(cli(config('smart'), 1), /at least one managed skill/)
  assert.match(cli(status), /Core none/)
  assert.deepEqual(readdirSync(cwd), [])
})

test('switch modes without reinstalling or losing BOM, CRLF, user text or an unterminated line', t => {
  const { cli, cwd, root } = sandbox(t)
  const path = join(cwd, 'AGENTS.md')
  const original = '\uFEFF# House rules\r\nKeep café names'
  writeFileSync(path, original)
  cli([...install, '--mode', 'manual'])
  assert.equal(read(path), original)
  cli([...install, '--skill', 'guiltyreview'])
  assert.equal(read(path), original)
  const skill = join(root, 'guiltycode', 'SKILL.md')
  const stats = statSync(skill)
  cli(config('smart'))
  const text = read(path)
  assert.ok(text.startsWith(original + '\r\n'))
  assert.match(text, /guiltyreview.*only on request/)
  assert.doesNotMatch(text, /guiltyperf/)
  assert.match(cli(status), /Mode smart +Core installed/)
  assert.ok(cli(status).includes('v' + version))
  assert.match(cli([...config('full'), '--dry-run']), /Core replace/)
  assert.equal(read(path), text)
  cli(install)
  cli(['update', ...target(), '--all', '--yes'])
  assert.equal(read(path), text)
  cli(config('full'))
  assert.match(read(path), /proactively/)
  cli(config('minimal'))
  assert.doesNotMatch(read(path), /guiltyreview/)
  assert.equal(statSync(skill).ino, stats.ino)
  assert.equal(statSync(skill).mtimeMs, stats.mtimeMs)
  cli(config('manual'))
  assert.equal(read(path), original)
  cli(config('smart'))
  writeFileSync(path, 'New line\r\n' + read(path) + '\r\nAfter')
  cli(uninstall)
  assert.equal(read(path), 'New line\r\n' + original + '\r\nAfter')
  assert.equal(existsSync(join(cwd, '.agents', '.guiltyslop-core.json')), false)
})

test('modified sections require specific approval and malformed markers block even replacement', t => {
  const { cli, cwd, root } = sandbox(t)
  const path = join(cwd, 'AGENTS.md')
  writeFileSync(path, '')
  cli(install)
  const modified = read(path).replace('GuiltySlop Core', 'Custom Core')
  writeFileSync(path, modified)
  assert.match(cli(status), /Core modified/)
  assert.match(cli(config('minimal'), 1), /--replace-modified/)
  assert.match(cli(uninstall, 1), /Modified managed/)
  assert.ok(existsSync(join(root, 'guiltycode')))
  assert.equal(read(path), modified)
  cli([...config('minimal'), '--replace-modified'])
  const clean = read(path)
  assert.match(clean, /GuiltySlop Core/)
  for (const contents of [clean + clean, clean.replace(':END', ':BROKEN'), 'My own instructions']) {
    writeFileSync(path, contents)
    assert.match(cli([...config('manual'), '--replace-modified'], 1), /malformed/)
    assert.equal(read(path), contents)
  }
  writeFileSync(path, clean)
  cli(uninstall)
  assert.equal(read(path), '')
})

test('shared project skills refresh all configured agents and preserve separate modes', t => {
  const { cli, cwd } = sandbox(t)
  cli(install)
  const rule = join(cwd, '.cursor', 'rules', 'guiltyslop.mdc')
  const github = join(cwd, '.github', 'copilot-instructions.md')
  const codex = join(cwd, 'AGENTS.md')
  cli(['install', ...target('cursor'), '--skill', 'guiltyui', '--yes'])
  cli(['config', ...target('copilot'), '--mode', 'minimal', '--yes'])
  assert.match(read(rule), /^---\nalwaysApply: true\n---/)
  assert.match(read(codex), /guiltyui/)
  assert.doesNotMatch(read(github), /guiltyui/)
  cli(['uninstall', ...target('copilot'), '--skill', 'guiltyui', '--yes'])
  for (const file of [rule, codex]) {
    assert.match(read(file), /guiltycode/)
    assert.doesNotMatch(read(file), /guiltyui/)
  }
  cli(uninstall)
  for (const file of [rule, github, codex]) assert.equal(existsSync(file), false)
  cli(['install', ...target('claude-code'), '--all', '--yes'])
  assert.match(read(join(cwd, '.claude', 'rules', 'guiltyslop.md')), /guiltyproof/)
})

test('temporary global profiles use documented instructions and Cursor reports files only', t => {
  const { cli, home } = sandbox(t)
  const paths = {
    codex: '.codex/AGENTS.md', copilot: '.copilot/copilot-instructions.md', 'claude-code': '.claude/CLAUDE.md'
  }
  for (const agent of agents) {
    const flags = target(agent, 'global')
    const args = [...flags, '--skill', 'guiltyperf', '--yes']
    cli(['install', ...args, '--mode', 'full'])
    const output = cli(['status', ...flags])
    assert.match(output, /Mode full/)
    if (agent === 'cursor') {
      assert.match(output, /Files only/)
      assert.ok(!existsSync(join(home, '.cursor')))
    } else {
      assert.match(read(join(home, paths[agent])), /guiltyperf/)
    }
    cli(['uninstall', ...args])
    if (paths[agent]) assert.equal(existsSync(join(home, paths[agent])), false)
  }
})

test('unsafe instruction paths, unrelated rules and forged receipts fail closed', t => {
  const { cli, cwd, home } = sandbox(t)
  const file = join(home, 'mine')
  writeFileSync(file, 'protected')
  linkSync(file, join(cwd, 'AGENTS.md'))
  assert.match(cli(install, 1), /Unsafe file/)
  symlinkSync(home, join(cwd, '.github'), 'junction')
  assert.match(cli(['install', ...target('copilot'), '--all', '--yes'], 1), /symbolic link/)
  const rules = join(cwd, '.cursor', 'rules')
  mkdirSync(rules, { recursive: true })
  writeFileSync(join(rules, 'guiltyslop.mdc'), 'mine')
  assert.match(cli(['install', ...target('cursor'), '--all', '--yes'], 1), /unrelated rule/)
  mkdirSync(join(cwd, '.agents'))
  writeFileSync(join(cwd, '.agents', '.guiltyslop-core.json'), '{"guiltyslop":1,"targets":{"../x":{}}}')
  assert.match(cli(install, 1), /Invalid activation receipt/)
  assert.equal(read(file), 'protected')
})

test('instruction transaction rolls back earlier writes after a concurrent edit', t => {
  const { cwd } = sandbox(t)
  const file = join(cwd, 'AGENTS.md')
  writeFileSync(file, 'original')
  const first = snapshot(cwd, ['AGENTS.md'])
  const second = snapshot(cwd, ['other'])
  writeFileSync(second.path, 'concurrent')
  assert.throws(() => writeChanges([{ ...first, after: 'changed' }, { ...second, after: 'new' }]), /changed during/)
  assert.equal(read(file), 'original')
  assert.equal(read(second.path), 'concurrent')
  assert.deepEqual(readdirSync(cwd).sort(), ['AGENTS.md', 'other'])
})
