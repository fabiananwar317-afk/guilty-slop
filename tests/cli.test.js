import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync,
  symlinkSync, unlinkSync, writeFileSync
} from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { stripVTControlCharacters } from 'node:util'
import { repo, sandbox } from './sandbox.js'
import { skills, version } from '../cli/lib/catalog.js'
import { apply, preview } from '../cli/lib/installer.js'

const local = ['--agent', 'codex', '--scope', 'project']
const one = [...local, '--skill', 'guiltycode', '--yes']
const all = [...local, '--all', '--yes']

test('help, version, dry run and list leave disk unchanged', t => {
  const { cli, cwd } = sandbox(t)
  assert.match(cli(['--help']), /--dry-run/)
  assert.equal(cli(['--version']).trim(), version)
  assert.match(cli(['list', ...local]), /guiltycode +absent/)
  const output = cli([...local, '--all', '--dry-run'])
  assert.match(output, /Dry run/)
  assert.doesNotMatch(output, /\x1b|GUILTY|Installation successful/)
  for (const skill of skills) assert.match(output, new RegExp(skill + ' +install'))
  assert.deepEqual(readdirSync(cwd), [])
})

test('installer branding follows terminal capabilities and confirmation', t => {
  const { execute, cwd } = sandbox(t)
  const entry = pathToFileURL(join(repo, 'cli/index.js')).href
  const banner = `██████╗ ██╗   ██╗██╗██╗  ████████╗██╗   ██╗   ███████╗██╗      ██████╗ ██████╗
██╔════╝ ██║   ██║██║██║  ╚══██╔══╝╚██╗ ██╔╝██╗██╔════╝██║     ██╔═══██╗██╔══██╗
██║  ███╗██║   ██║██║██║     ██║    ╚████╔╝ ╚═╝███████╗██║     ██║   ██║██████╔╝
██║   ██║██║   ██║██║██║     ██║     ╚██╔╝  ▄█╗╚════██║██║     ██║   ██║██╔═══╝
╚██████╔╝╚██████╔╝██║███████╗██║      ██║   ▀═╝███████║███████╗╚██████╔╝██║
 ╚═════╝  ╚═════╝ ╚═╝╚══════╝╚═╝      ╚═╝      ╚══════╝╚══════╝ ╚═════╝ ╚═╝`
  function launch(columns, depth, locale, noColor = false, confirm = false) {
    return execute(['--input-type=module', '--eval', `
      import { Interface } from 'node:readline/promises'
      process.stdin.isTTY = process.stdout.isTTY = true
      process.stdout.columns = ${columns}
      process.stdout.getColorDepth = () => ${depth}
      process.env.TERM = 'xterm'
      process.env.LC_ALL = '${locale}'
      if (!${noColor}) delete process.env.NO_COLOR
      const answers = ['1,3', '1', '1', '', '${confirm ? 'yes' : ''}']
      Interface.prototype.question = async function (prompt) {
        console.log(prompt)
        return answers.shift()
      }
      await import('${entry}')
    `])
  }

  const wide = launch(100, 24, 'en_US.UTF-8')
  assert.match(wide, /\x1b\[38;2;247;244;238m█/)
  assert.match(wide, /\x1b\[38;2;230;57;70m▄█╗/)
  const plain = stripVTControlCharacters(wide)
  assert.equal(plain.split(banner).length, 2)
  assert.ok(plain.startsWith(banner + '\n\nGuilty until proven otherwise.\nTrust is earned, not generated.\nv' + version))
  assert.match(plain, /Cancelled/)
  assert.doesNotMatch(plain, /Installation successful/)
  assert.deepEqual(readdirSync(cwd), [])

  const narrow = launch(36, 4, 'en_US.UTF-8')
  assert.match(narrow, /\x1b\[91m:SLOP/)
  assert.doesNotMatch(narrow, /█|38;2/)
  assert.ok(stripVTControlCharacters(narrow).split('\n').every(row => row.length <= 36))
  const ascii = launch(100, 8, 'C')
  assert.match(ascii, /\x1b\[38;5;\d+m:SLOP/)
  assert.doesNotMatch(ascii, /█/)

  const installed = launch(100, 24, 'en_US.UTF-8', true, true)
  assert.doesNotMatch(installed, /\x1b/)
  assert.ok(installed.startsWith(banner))
  assert.match(installed, /Installation successful\.\nInstalled skills: 2 \(2 new\)\nAgent: codex   Scope: project\nActivation: smart/)
  assert.ok(installed.trimEnd().endsWith('Trust is earned, not generated.'))
})

test('reject ambiguous commands, traversal and unconfirmed writes', t => {
  const { cli, cwd } = sandbox(t)
  for (const args of [
    [], ['destroy', ...all], [...all, '--skill', 'guiltycode'], [...one, '--skill', '../other'],
    [...local, '--all'], ['--agent', '../', '--scope', 'global', '--yes', '--all'],
    ['--agent', 'cursor', '--scope', '../', '--all', '--yes'], ['--force', ...one]
  ]) assert.match(cli(args, 1), /GuiltySlop:/)
  assert.deepEqual(readdirSync(cwd), [])
})

test('install all, detect shared copies, preserve unrelated files and uninstall individually', t => {
  const { cli, root } = sandbox(t)
  cli(['install', ...all])
  assert.deepEqual(readdirSync(root).sort(), [...skills].sort())
  for (const skill of skills) {
    const source = join(repo, 'skills', skill)
    for (const file of readdirSync(source, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue
      const relative = file.name === 'SKILL.md' ? file.name : join('references', file.name)
      assert.deepEqual(readFileSync(join(root, skill, relative)), readFileSync(join(source, relative)))
    }
  }
  assert.match(cli(one), /already installed/)
  assert.match(cli(['update', ...all]), /up to date/)
  for (const agent of ['cursor', 'copilot']) {
    assert.match(cli(['list', '--agent', agent, '--scope', 'project']), /guiltyui +managed/)
  }
  writeFileSync(join(root, 'unrelated'), 'keep')
  cli(['uninstall', ...one, '--skill', 'guiltyui'])
  assert.equal(existsSync(join(root, 'guiltycode')), false)
  assert.equal(existsSync(join(root, 'guiltyui')), false)
  assert.equal(existsSync(join(root, 'guiltywrite')), true)
  cli(['uninstall', ...all])
  assert.deepEqual(readdirSync(root), ['unrelated'])
})

test('global scope uses only a temporary home and keeps Claude separate', t => {
  const { cli, home, cwd } = sandbox(t)
  for (const [agent, prefix] of [['claude-code', '.claude'], ['codex', '.agents']]) {
    const flags = ['--agent', agent, '--scope', 'global', '--skill', 'guiltyperf', '--yes']
    const dest = join(home, prefix, 'skills', 'guiltyperf')
    assert.ok(cli(['install', ...flags, '--dry-run']).includes(home))
    cli(flags)
    assert.ok(existsSync(join(dest, 'SKILL.md')))
    cli(['uninstall', ...flags])
    assert.ok(!existsSync(dest))
  }
  assert.deepEqual(readdirSync(cwd), [])
})

test('protect unmanaged, changed, added and invalid content before any writes', t => {
  const { root, cli } = sandbox(t)
  const code = join(root, 'guiltycode')
  cli(one)
  for (const file of ['SKILL.md', 'references/extra.md', '.guiltyslop.json']) {
    const path = join(code, file)
    const original = existsSync(path) ? readFileSync(path) : null
    writeFileSync(path, 'mine')
    for (const action of ['update', 'uninstall', 'install']) {
      assert.match(cli([action, ...all], 1), /refused/)
      assert.equal(readFileSync(join(code, file), 'utf8'), 'mine')
    }
    assert.deepEqual(readdirSync(root), ['guiltycode'])
    if (original) writeFileSync(path, original)
    else unlinkSync(path)
  }
  mkdirSync(join(root, 'guiltywrite'))
  const refused = cli(['install', ...all], 1)
  assert.match(refused, /guiltywrite +unmanaged/)
  assert.doesNotMatch(refused, /Installation successful/)
  assert.deepEqual(readdirSync(join(root, 'guiltywrite')), [])
})

test('refuse linked parents and linked entries without changing their destinations', t => {
  const { cli, cwd, dir, root } = sandbox(t)
  const outside = join(dir, 'outside')
  mkdirSync(outside)
  symlinkSync(outside, join(cwd, '.claude'), 'junction')
  assert.match(cli(['--agent', 'claude-code', '--scope', 'project', '--all', '--yes'], 1), /symbolic link/)
  cli(one)
  symlinkSync(outside, join(root, 'guiltycode', 'references', 'link'), 'junction')
  assert.match(cli(['uninstall', ...one], 1), /symbolic link/)
  assert.deepEqual(readdirSync(outside), [])
})

test('stale approval and concurrent writers cannot replace a selection', t => {
  const { cli, root, cwd } = sandbox(t)
  const location = { root, directory: '.agents', base: cwd, agent: 'codex', scope: 'project' }
  const selection = ['guiltycode']
  const approved = preview(location, selection, 'install')
  cli(one)
  assert.throws(() => apply(location, selection, 'install', approved, assert.fail), /changed/)
  mkdirSync(join(root, '.guiltyslop-lock'))
  assert.match(cli(['uninstall', ...one], 1), /operation may be active/)
  assert.ok(existsSync(join(root, 'guiltycode', 'SKILL.md')))
})

test('update replaces an older bundle and a failed staging step leaves the old copy usable', t => {
  const { cli, root, dir } = sandbox(t)
  const fixture = join(dir, 'fixture')
  mkdirSync(fixture)
  for (const path of ['cli', 'skills']) cpSync(join(repo, path), join(fixture, path), { recursive: true })
  writeFileSync(join(fixture, 'package.json'), JSON.stringify({ type: 'module', version: '0.9.0' }))
  writeFileSync(join(fixture, 'skills', 'guiltycode', 'SKILL.md'), 'old content')
  cli(one, 0, fixture)
  const path = join(root, 'guiltycode', 'SKILL.md')
  assert.match(cli(['update', ...one, '--dry-run']), /update v0.9.0/)
  assert.equal(readFileSync(path, 'utf8'), 'old content')
  cli(['update', ...one])
  const expected = readFileSync(join(repo, 'skills', 'guiltycode', 'SKILL.md'), 'utf8')
  assert.equal(readFileSync(path, 'utf8'), expected)
  symlinkSync(join(dir, 'home'), join(fixture, 'skills', 'guiltycode', 'unsafe'), 'junction')
  assert.match(cli(['update', ...one], 1, fixture), /symbolic link/)
  const instructions = readFileSync(join(dir, 'test project', 'AGENTS.md'), 'utf8')
  const batch = ['install', ...local, '--skill', 'guiltyui', '--skill', 'guiltyperf', '--yes']
  symlinkSync(join(dir, 'home'), join(fixture, 'skills', 'guiltyperf', 'unsafe'), 'junction')
  assert.match(cli(batch, 1, fixture), /symbolic link/)
  assert.equal(readFileSync(join(dir, 'test project', 'AGENTS.md'), 'utf8'), instructions)
  assert.equal(readFileSync(path, 'utf8'), expected)
  assert.match(cli(['list', ...local]), /guiltycode +managed/)
  assert.deepEqual(readdirSync(root), ['guiltycode'])
})
