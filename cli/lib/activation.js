import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { agents } from './catalog.js'
import { core, modes } from './core.js'
import { snapshot, stat } from './files.js'

const begin = '<!-- GUILTYSLOP:BEGIN -->'
const end = '<!-- GUILTYSLOP:END -->'
const cursorHeader = '---\nalwaysApply: true\n---\n'
const hash = text => createHash('sha256').update(text).digest('hex')

function adapter({ base, scope }, agent) {
  const global = scope === 'global'
  if (agent === 'cursor') {
    if (global) return { note: 'Files only. Global Cursor User Rules require the settings UI.' }
    return { segments: ['.cursor', 'rules', 'guiltyslop.mdc'], dedicated: true,
      note: 'Cursor project rule for Agents Window. Team rules take precedence.' }
  }
  const [folder, variable] = {
    codex: ['.codex', 'CODEX_HOME'],
    'claude-code': ['.claude', 'CLAUDE_CONFIG_DIR'],
    copilot: ['.copilot', 'COPILOT_HOME']
  }[agent]
  const custom = global && process.env[variable] && resolve(process.env[variable]) !== join(base, folder)
  if (custom) return { note: `Files only at default paths. Custom ${variable} profiles are unsupported.` }
  if (agent === 'codex') {
    return { segments: global ? [folder, 'AGENTS.md'] : ['AGENTS.md'],
      note: 'Codex overrides, nearer instructions and context limits can affect loading.' }
  }
  if (agent === 'claude-code') {
    return { segments: global ? [folder, 'CLAUDE.md'] : [folder, 'rules', 'guiltyslop.md'],
      dedicated: !global, note: 'Claude Code settings can exclude project or user instructions.' }
  }
  return { segments: [global ? folder : '.github', 'copilot-instructions.md'],
    note: 'Copilot CLI may combine multiple instruction files without a fixed priority.' }
}

function readState(file, directory) {
  if (file.before === null) return {}
  const invalid = () => { throw new Error(`Invalid activation receipt at ${file.path}`) }
  let data
  try {
    data = JSON.parse(file.before)
  } catch {
    invalid()
  }
  if (data?.guiltyslop !== 1 || !data.targets || typeof data.targets !== 'object' ||
      Array.isArray(data.targets) || Object.keys(data).length !== 2) invalid()
  for (const [agent, entry] of Object.entries(data.targets)) {
    if (!agents.includes(agent) || (agent === 'claude-code') !== (directory === '.claude') ||
        !modes.includes(entry?.mode)) invalid()
    if (entry.sha256 === undefined) {
      if (Object.keys(entry).length !== 1) invalid()
    } else if (entry.mode === 'manual' || !/^[a-f0-9]{64}$/.test(entry.sha256) || typeof entry.created !== 'boolean' ||
        !['', '\n', '\r\n'].includes(entry.separator) || Object.keys(entry).length !== 4) invalid()
  }
  return data.targets
}

function section(file, record, agent) {
  const text = file.before ?? ''
  const markers = text.match(/<!--\s*GUILTYSLOP\b/gi) ?? []
  if (!markers.length && !record?.sha256) return null
  const start = text.indexOf(begin)
  const last = text.indexOf(end)
  if (markers.length !== 2 || start < 0 || last <= start || !record?.sha256 ||
      !/^\r?\n/.test(text.slice(start + begin.length)) || text[last - 1] !== '\n') {
    throw new Error(`Missing, conflicting or malformed GuiltySlop section in ${file.path}. Restore the original markers and receipt.`)
  }
  const eol = text[start + begin.length] === '\r' ? '\r\n' : '\n'
  const header = agent === 'cursor' ? cursorHeader.replaceAll('\n', eol) : ''
  if (header && text.slice(0, start) !== header) throw new Error(`Conflicting rule header in ${file.path}`)
  const offset = start - header.length
  const stop = last + end.length
  const block = text.slice(offset, stop)
  return { before: text.slice(0, offset), after: text.slice(stop), eol, modified: hash(block) !== record.sha256 }
}

function instructionChange(file, agent, record, mode, installed, dedicated, options) {
  const prior = section(file, record, agent)
  if (dedicated && !prior && file.before !== null && mode !== 'manual') {
    throw new Error(`Refusing unrelated rule at ${file.path}`)
  }
  const eol = prior?.eol ?? (file.before?.includes('\r\n') ? '\r\n' : '\n')
  const prefix = prior?.before ?? file.before ?? ''
  const suffix = prior?.after ?? ''
  const separator = prior ? record.separator : prefix && !prefix.endsWith('\n') ? eol : ''
  const created = prior ? record.created : file.before === null
  const body = core(mode, installed)
  let next
  let after = file.before
  if (body) {
    const header = agent === 'cursor' ? cursorHeader : ''
    const block = `${header}${begin}\n${body}\n${end}`.replaceAll('\n', eol)
    after = prefix + (prior ? '' : separator) + block + suffix
    next = { mode, created, separator, sha256: hash(block) }
  } else if (prior) {
    after = prefix + suffix
    if (separator && prefix.endsWith(separator) && (!suffix || suffix.startsWith('\n') || suffix.startsWith('\r\n'))) {
      after = prefix.slice(0, -separator.length) + suffix
    }
    if (!after && created) after = null
  }
  const changed = file.before !== after
  if (prior?.modified && !options.replace && !options.status) {
    throw new Error(`Modified managed section in ${file.path}. Inspect it first. Use --replace-modified with explicit confirmation to replace or remove it.`)
  }
  let detail = prior ? 'installed' : 'none'
  if (options.status && prior?.modified) detail = 'modified'
  else if (options.status && changed) detail = 'outdated'
  else if (changed) detail = !next ? 'remove' : prior ? 'replace' : 'add'
  if (prior?.modified && !options.status) detail += ' modified section'
  return { next, detail, change: changed ? { ...file, after } : null }
}

export function activation(location, installed, action, options) {
  const { base, directory, agent } = location
  const file = snapshot(base, [directory, '.guiltyslop-core.json'])
  const targets = readState(file, directory)
  const status = action === 'status'
  const selected = targets[agent]?.mode ?? 'manual'
  const requested = options.mode ?? (action === 'install' && !targets[agent] ? 'smart' : selected)
  const changes = []
  const messages = []
  if (action === 'config' && !installed.length && requested !== 'manual') {
    throw new Error('Install at least one managed skill before configuring activation.')
  }
  const affected = new Set([agent])
  if (!status && action !== 'config') {
    for (const other of Object.keys(targets)) affected.add(other)
  }
  for (const id of affected) {
    const record = targets[id]
    const mode = !installed.length && !status ? 'manual' : id === agent ? requested : record.mode
    const keep = installed.length > 0 && (record || action === 'install' || action === 'config')
    const { segments, dedicated, note } = adapter(location, id)
    const label = `${id}  Mode ${mode}  Core`
    if (!segments) {
      if (record?.sha256) throw new Error(`Cannot safely manage existing ${id} instructions. ${note}`)
      if (keep) targets[id] = { mode }
      else delete targets[id]
      messages.push(`${label} unavailable. ${note}`)
      continue
    }
    if (!record?.sha256 && mode === 'manual' && !status) {
      if (keep) targets[id] = { mode }
      else delete targets[id]
      messages.push(`${label} none`)
      continue
    }
    if (record && !record.sha256 && mode !== 'manual' && !status &&
        !(id === agent && (action === 'install' || action === 'config'))) {
      messages.push(`${label} unavailable. Use config to enable persistence.`)
      continue
    }
    const target = snapshot(base, segments)
    const { next, detail, change } = instructionChange(target, id, record, mode, installed, dedicated,
      { replace: options.replace && id === agent, status })
    if (next) targets[id] = next
    else if (keep) targets[id] = { mode }
    else delete targets[id]
    if (change && !status) changes.push(change)
    messages.push(`${label} ${detail}  ${target.path}`)
    if (id === 'codex' && stat(join(dirname(target.path), 'AGENTS.override.md'))) {
      messages.push('AGENTS.override.md takes precedence here. The Core may be ignored.')
    }
    if (status || mode !== 'manual') messages.push(note)
  }
  const after = Object.keys(targets).length ? JSON.stringify({ guiltyslop: 1, targets }, null, 2) + '\n' : null
  if (!status && after !== file.before) {
    messages.push(`Activation receipt  ${after === null ? 'remove' : 'write'}  ${file.path}`)
    changes.push({ ...file, after })
  }
  return { changes, messages, mode: requested, hasCore: Boolean(targets[agent]?.sha256) }
}
