export const modes = ['smart', 'minimal', 'manual', 'full']

const essentials = `GuiltySlop Core
Follow host, repo and user rules. Stay in scope. Fix causes with enforceable safeguards. Avoid extra files and dependencies. Verify in at most two grouped rounds unless the user specifies otherwise. Report actual results and gaps. Be concise. Preserve exact details and risks.`

const routes = {
  guiltycode: 'debugging or complex implementation',
  guiltyprompt: 'requested modes or prompt optimization',
  guiltyui: 'frontend design or accessibility',
  guiltyproof: 'verification or risky state and sync',
  guiltyperf: 'profiling or optimization including FPS',
  guiltyreview: 'review or audit only on request',
  guiltywrite: 'copy or documentation'
}

export function core(mode, installed) {
  if (!modes.includes(mode)) throw new Error('Unknown activation mode')
  if (mode === 'manual' || !installed.length) return ''
  if (mode === 'minimal') return essentials + ' Use specialized skills only on explicit request.'
  const guidance = [
    essentials,
    'Honor explicit skills. Otherwise use Core alone for trivial edits. Read one matching SKILL.md silently with task files. Reuse context and checks. Add a skill only for a distinct unmet need. Open individual references only as needed. Keep tool output focused.'
  ]
  for (const id of installed) {
    const purpose = mode === 'full' && id === 'guiltyreview'
      ? 'independent review on request or proactively for genuinely high-risk changes'
      : routes[id]
    guidance.push(`- ${id} for ${purpose}.`)
  }
  return guidance.join('\n')
}
