/** Source blocks often start flush and continue indented; Markdown would turn the rest into code. */
export function unindent(text: string) {
  const trimmed = text.replace(/^\n+|\n+$/g, '')
  const nl = trimmed.indexOf('\n')
  if (nl === -1) return trimmed.trim()
  const first = trimmed.slice(0, nl).trim()
  const rest = trimmed.slice(nl + 1).split('\n')
  const indent = Math.min(...rest.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length), Infinity)
  const body = rest.map((l) => l.slice(Number.isFinite(indent) ? indent : 0)).join('\n')
  return `${first}\n${body}`.trim()
}
