import { COUNTRY_CODES, getFlagUrl } from './countryFlags'

const codeToFlag = (code: string) => {
  const letters = code.replace(/[^a-zA-Z]/g, '').toUpperCase()
  if (letters.length < 2) return ''
  return String.fromCodePoint(...letters.split('').map((c) => 0x1F1E6 + c.charCodeAt(0) - 65))
}

export function getFlag(teamName: string): string {
  const code = COUNTRY_CODES[teamName]
  if (code) return codeToFlag(code)
  const lower = teamName.toLowerCase()
  for (const [name, c] of Object.entries(COUNTRY_CODES)) {
    const ln = name.toLowerCase()
    if (lower === ln || lower.startsWith(ln) || lower.includes(ln) || ln.startsWith(lower) || ln.includes(lower)) {
      return codeToFlag(c)
    }
  }
  return ''
}

export { getFlagUrl }
