import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { repo, sandbox } from './sandbox.js'
import { skills, version } from '../cli/lib/catalog.js'

const files = ['package.json', 'README.md', 'LICENSE',
  'cli/index.js', 'cli/lib/catalog.js', 'cli/lib/installer.js',
  'cli/lib/activation.js', 'cli/lib/core.js', 'cli/lib/files.js']
const read = path => readFileSync(join(repo, path), 'utf8')
const expected = ['guiltycode', 'guiltyprompt', 'guiltyui', 'guiltyproof', 'guiltyperf', 'guiltyreview', 'guiltywrite']

test('catalog, version and executable match the V1 package contract', () => {
  const pkg = JSON.parse(read('package.json'))
  assert.equal(pkg.name, 'guiltyslop')
  assert.equal(version, '1.0.0-alpha.1')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.engines.node, '>=22')
  assert.deepEqual(pkg.bin, { guiltyslop: 'cli/index.js' })
  assert.ok(read(pkg.bin.guiltyslop).startsWith('#!/usr/bin/env node\n'))
  assert.deepEqual(pkg.dependencies ?? {}, {})
  assert.deepEqual(skills, expected)
  assert.deepEqual(readdirSync(join(repo, 'skills')).sort(), [...expected].sort())
})

for (const skill of expected) {
  test(`${skill} has matching metadata and self-contained references`, () => {
    const base = 'skills/' + skill
    const main = base + '/SKILL.md'
    const content = read(main).replaceAll('\r\n', '\n')
    // This package uses a strict subset of YAML with two plain string fields.
    const header = /^---\nname: ([a-z0-9-]{1,64})\ndescription: ([A-Z][a-zA-Z0-9 ,.-]{1,1023})\n---\n/.exec(content)
    assert.ok(header, 'Invalid frontmatter')
    assert.equal(header[1], skill)
    const links = [...content.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1])
    assert.ok(links.length > 0)
    for (const path of links) {
      assert.match(path, /^references\/[a-z0-9-]+\.md$/)
      assert.match(read(base + '/' + path), /^# .+/)
    }
    assert.deepEqual(readdirSync(join(repo, base, 'references')).sort(),
      [...new Set(links.map(path => path.slice('references/'.length)))].sort())
  })
}

test('packed tarball has only distribution files and runs through the installed npm bin', t => {
  const { dir, cwd, execute, root } = sandbox(t)
  const npm = process.env.npm_execpath ?? join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js')
  const run = (args, work = cwd) => execute([npm, '--offline', '--ignore-scripts', '--no-audit',
    '--no-fund', '--cache', join(dir, 'cache'), '--loglevel=error', ...args], 0, work)
  const packed = JSON.parse(run(['pack', '--json', '--pack-destination', dir], repo))
  const pack = Array.isArray(packed) ? packed[0] : packed.guiltyslop
  const expectedFiles = [...files]
  for (const skill of expected) {
    const base = 'skills/' + skill
    expectedFiles.push(base + '/SKILL.md')
    for (const name of readdirSync(join(repo, base, 'references'))) {
      expectedFiles.push(base + '/references/' + name)
    }
  }
  assert.deepEqual(pack.files.map(file => file.path).sort(), expectedFiles.sort())
  assert.ok(pack.unpackedSize < 500000)
  t.diagnostic(`${pack.files.length} files, ${pack.size} packed bytes, ${pack.unpackedSize} unpacked bytes`)
  writeFileSync(join(cwd, 'package.json'), '{"private":true}')
  run(['install', '--no-save', '--package-lock=false', join(dir, pack.filename)])
  const bin = args => run(['exec', '--yes=false', '--', 'guiltyslop', ...args])
  assert.equal(bin(['--version']).trim(), version)
  const flags = ['--agent', 'codex', '--scope', 'project', '--all', '--yes']
  bin(['install', ...flags])
  assert.ok(existsSync(join(root, 'guiltyui', 'references', 'layout.md')))
  const target = ['--agent', 'codex', '--scope', 'project']
  assert.match(bin(['status', ...target]), /Mode smart +Core installed/)
  bin(['config', ...target, '--mode', 'minimal', '--yes'])
  assert.ok(!readFileSync(join(cwd, 'AGENTS.md'), 'utf8').includes('guiltyui'))
  assert.match(bin(['update', ...flags]), /up to date/)
  bin(['uninstall', ...flags])
  assert.equal(existsSync(join(cwd, 'AGENTS.md')), false)
  assert.deepEqual(readdirSync(root), [])
})
