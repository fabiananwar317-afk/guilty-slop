import { createHash } from 'node:crypto'
import {
  mkdirSync, readdirSync, readFileSync, renameSync, rmSync,
  rmdirSync, writeFileSync
} from 'node:fs'
import { join } from 'node:path'
import { bundle, skills, version } from './catalog.js'

import { activation } from './activation.js'
import { directory, stat, writeChanges } from './files.js'

const receipt = '.guiltyslop.json'

function checkRoot({ base, directory: agent, root }, create = false) {
  if (!directory(base)) throw new Error(`Missing installation base ${base}`)
  return directory(join(base, agent), create) && directory(root, create)
}

// Walk the actual tree so a receipt cannot direct file operations elsewhere.
function digest(source, copyTo) {
  const hash = createHash('sha256')
  function visit(folder, relative) {
    for (const name of readdirSync(folder).sort()) {
      if (!relative && name === receipt) continue
      const file = join(folder, name)
      const path = relative + name
      const info = stat(file)
      if (info.isDirectory()) {
        hash.update(JSON.stringify([path, 'dir']))
        if (copyTo) mkdirSync(join(copyTo, path))
        visit(file, path + '/')
      } else if (info.isFile() && info.nlink === 1) {
        const data = readFileSync(file)
        hash.update(JSON.stringify([path, data.length])).update(data)
        if (copyTo) writeFileSync(join(copyTo, path), data, { flag: 'wx' })
      } else {
        throw new Error(`Unsafe entry at ${file}`)
      }
    }
  }
  visit(source, '')
  return hash.digest('hex')
}

function inspect(path, skill) {
  if (!directory(path)) return { state: 'absent' }
  const marker = join(path, receipt)
  const info = stat(marker)
  if (!info) return { state: 'unmanaged' }
  if (!info.isFile() || info.nlink !== 1 || info.size > 512) return { state: 'invalid receipt' }
  const raw = readFileSync(marker, 'utf8')
  let record
  try {
    record = JSON.parse(raw)
  } catch {
    return { state: 'invalid receipt' }
  }
  if (record?.skill !== skill || typeof record.version !== 'string' ||
      !/^\d+\.\d+\.\d+[-.a-z0-9]*$/.test(record.version) ||
      raw !== JSON.stringify({ skill, version: record.version, sha256: record.sha256 }) + '\n') {
    return { state: 'invalid receipt' }
  }
  if (record.sha256 !== digest(path)) return { state: 'modified' }
  return { state: 'managed', ...record }
}

function bundledSource(skill) {
  const source = join(bundle, skill)
  if (!directory(bundle) || !directory(source) || !stat(join(source, 'SKILL.md'))?.isFile()) {
    throw new Error(`Incomplete bundle for ${skill}`)
  }
  return source
}

function plan(root, skill, action) {
  if (!skills.includes(skill)) throw new Error(`Unknown skill ${skill}`)
  const target = join(root, skill)
  const current = inspect(target, skill)
  const item = { skill, target, current, detail: current.state }
  if (['list', 'status', 'config'].includes(action)) {
    if (current.version) item.detail = `managed v${current.version}`
    return item
  }
  if (current.state === 'absent') {
    if (action === 'install') item.change = 'install'
    else item.detail = 'absent, skipped'
  } else if (current.state !== 'managed') {
    item.blocked = true
    item.detail += ', refused'
  } else if (action === 'uninstall') {
    item.change = 'uninstall'
  } else if (action === 'install') {
    item.detail = `already installed v${current.version}, use update to refresh`
  } else if (action === 'update') {
    if (current.version === version && current.sha256 === digest(bundledSource(skill))) {
      item.detail = 'up to date'
    } else {
      item.change = 'update'
    }
  }
  return item
}

export function preview(location, selection, action, options = {}) {
  checkRoot(location)
  const items = selection.map(skill => plan(location.root, skill, action))
  if (action === 'list' || items.some(item => item.blocked)) return { items, changes: [], messages: [] }
  const installed = []
  for (const skill of skills) {
    const item = items.find(entry => entry.skill === skill) ?? plan(location.root, skill, 'list')
    if (item.change === 'install' || (item.current.state === 'managed' && item.change !== 'uninstall')) {
      installed.push(skill)
    }
  }
  const settings = activation(location, installed, action, options)
  return { items, installedCount: installed.length, ...settings }
}

function stage(skill, path) {
  const sha256 = digest(bundledSource(skill), path)
  writeFileSync(join(path, receipt), JSON.stringify({ skill, version, sha256 }) + '\n', { flag: 'wx' })
  if (inspect(path, skill).state !== 'managed') throw new Error(`Copy failed for ${skill}`)
}

function moveToFreePath(source, target) {
  if (stat(target)) throw new Error(`Destination already exists at ${target}`)
  renameSync(source, target)
}

function commit(items, changes, lock) {
  const staged = []
  const backups = []
  const undo = []
  try {
    for (const { skill, change, target, current } of items) {
      const next = join(lock, 'next-' + skill)
      const old = join(lock, 'previous-' + skill)
      if (change !== 'uninstall') {
        mkdirSync(next)
        staged.push(next)
        stage(skill, next)
      }
      if (change !== 'install') {
        moveToFreePath(target, old)
        backups.push(old)
        undo.push(() => moveToFreePath(old, target))
        const saved = inspect(old, skill)
        if (saved.state !== 'managed' || saved.sha256 !== current.sha256 || saved.version !== current.version) {
          throw new Error(`${skill} changed during installation`)
        }
      }
      if (change !== 'uninstall') {
        moveToFreePath(next, target)
        undo.push(() => {
          if (inspect(target, skill).state !== 'managed') throw new Error(`Cannot undo changes to ${skill}`)
          moveToFreePath(target, next)
        })
      }
    }
    writeChanges(changes)
  } catch (error) {
    for (const restore of undo.reverse()) restore()
    for (const path of staged) rmSync(path, { recursive: true })
    throw error
  }
  for (const path of backups) rmSync(path, { recursive: true })
}

export function apply(location, selection, action, approved, report, options = {}) {
  if (!approved.items.some(item => item.change) && !approved.changes.length) return
  checkRoot(location, true)
  const lock = join(location.root, '.guiltyslop-lock')
  try {
    mkdirSync(lock, { mode: 0o700 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    throw new Error(`Another operation may be active. Inspect ${lock} before retrying.`)
  }
  try {
    const plan = preview(location, selection, action, options)
    if (plan.items.some(item => item.blocked) || JSON.stringify(plan) !== JSON.stringify(approved)) {
      throw new Error('Installation changed. Review the selection again.')
    }
    const items = plan.items.filter(item => item.change)
    commit(items, plan.changes, lock)
    for (const item of items) report(`${item.skill} ${item.change} complete`)
    if (plan.changes.length) report('Activation settings updated.')
  } catch (error) {
    // Keep any uncommitted backup for recovery if restoring it failed.
    if (readdirSync(lock).length) {
      throw new Error(`${error.message}. Inspect recovery files in ${lock}`, { cause: error })
    }
    rmdirSync(lock)
    throw error
  }
  rmdirSync(lock)
}
