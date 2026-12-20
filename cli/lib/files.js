import { randomUUID } from 'node:crypto'
import {
  chmodSync, closeSync, linkSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync
} from 'node:fs'
import { dirname, join } from 'node:path'

export function stat(path) {
  const info = lstatSync(path, { throwIfNoEntry: false })
  if (info?.isSymbolicLink()) throw new Error(`Refusing symbolic link at ${path}`)
  return info
}

export function directory(path, create = false) {
  const info = stat(path)
  if (info && !info.isDirectory()) throw new Error(`Expected a directory at ${path}`)
  if (!info && create) mkdirSync(path)
  return Boolean(info || create)
}

// All segments come from the adapter, never from a saved path or CLI input.
function parents(base, segments, create) {
  let parent = base
  if (!directory(parent)) throw new Error(`Missing installation base ${base}`)
  for (const step of segments.slice(0, -1)) {
    parent = join(parent, step)
    directory(parent, create)
  }
}

export function snapshot(base, segments) {
  parents(base, segments, false)
  const path = join(base, ...segments)
  const info = stat(path)
  if (info && (!info.isFile() || info.nlink !== 1)) throw new Error(`Unsafe file at ${path}`)
  const data = info ? readFileSync(path) : null
  const before = data?.toString('utf8') ?? null
  if (data && (before.includes('\0') || !Buffer.from(before).equals(data))) {
    throw new Error(`Expected UTF-8 text at ${path}`)
  }
  return { base, segments, path, before, permissions: info ? info.mode & 0o777 : 0o600 }
}

function replace(file, expected, value) {
  const { base, segments, path, permissions } = file
  parents(base, segments, true)
  const check = () => {
    const now = snapshot(base, segments)
    if (now.before !== expected || (expected !== null && now.permissions !== permissions)) {
      throw new Error(`File changed during operation at ${path}`)
    }
  }
  check()
  if (value === null) return unlinkSync(path)
  const temp = join(dirname(path), `.guiltyslop-${randomUUID()}.tmp`)
  const descriptor = openSync(temp, 'wx', 0o600)
  try {
    try {
      writeFileSync(descriptor, value)
    } finally {
      closeSync(descriptor)
    }
    chmodSync(temp, permissions)
    check()
    if (expected === null) linkSync(temp, path)
    else renameSync(temp, path)
  } finally {
    if (stat(temp)) unlinkSync(temp)
  }
}

export function writeChanges(changes) {
  const written = []
  try {
    for (const file of changes) {
      replace(file, file.before, file.after)
      written.push(file)
    }
  } catch (error) {
    const errors = [error.message]
    for (const file of written.reverse()) {
      try {
        replace(file, file.after, file.before)
      } catch (rollback) {
        errors.push(`Rollback failed for ${file.path}. ${rollback.message}`)
      }
    }
    throw new Error(errors.join('\n'), { cause: error })
  }
}
