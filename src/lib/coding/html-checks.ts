import type { HtmlCheck } from '../../content/coding'
import type { CheckOutcome } from './blocks'

interface StyleRule {
  selectors: string[]
  declarations: Map<string, string>
}

function normalise(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase()
}

function normaliseSelector(selector: string): string {
  return selector.replace(/\s+/g, ' ').replace(/\s*([>+~])\s*/g, ' $1 ').replace(/\s+/g, ' ').trim().toLowerCase()
}

/** Parses simple CSS rules (selector { property: value; }) from a stylesheet. */
export function parseStyleRules(css: string): StyleRule[] {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules: StyleRule[] = []
  const rulePattern = /([^{}]+)\{([^{}]*)\}/g
  let match: RegExpExecArray | null
  while ((match = rulePattern.exec(cleaned)) !== null) {
    const selectorText = match[1].trim()
    if (!selectorText || selectorText.startsWith('@')) continue
    const declarations = new Map<string, string>()
    for (const part of match[2].split(';')) {
      const colon = part.indexOf(':')
      if (colon < 0) continue
      const property = part.slice(0, colon).trim().toLowerCase()
      const value = part.slice(colon + 1).replace(/!important/i, '').trim().toLowerCase()
      if (property && value) declarations.set(property, value)
    }
    rules.push({
      selectors: selectorText.split(',').map(normaliseSelector).filter(Boolean),
      declarations,
    })
  }
  return rules
}

function declarationValue(rules: StyleRule[], selector: string, property: string): string | null {
  const wantedSelector = normaliseSelector(selector)
  const wantedProperty = property.toLowerCase()
  let found: string | null = null
  for (const rule of rules) {
    if (!rule.selectors.includes(wantedSelector)) continue
    for (const [name, value] of rule.declarations) {
      // "padding" also counts when the learner wrote padding-top, padding-left and so on.
      if (name === wantedProperty || name.startsWith(`${wantedProperty}-`)) {
        found = found === null ? value : `${found} ${value}`
      }
      if (wantedProperty === 'border' && (name === 'border-width' || name === 'border-style' || name === 'border-color')) {
        found = found === null ? value : `${found} ${value}`
      }
    }
  }
  return found
}

/** Runs the HTML/CSS checks against the learner's source code. */
export function evaluateHtmlChecks(html: string, checks: HtmlCheck[]): CheckOutcome[] {
  if (typeof DOMParser === 'undefined') {
    return checks.map((check) => ({ id: check.label, label: check.label, passed: false }))
  }
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const rules = parseStyleRules(
    [...doc.querySelectorAll('style')].map((style) => style.textContent ?? '').join('\n'),
  )

  return checks.map((check) => {
    let passed = false
    try {
      if (check.type === 'element') {
        const matches = [...doc.querySelectorAll(check.selector)]
        const enough = matches.length >= (check.minCount ?? 1)
        if (check.textIncludes) {
          const wanted = normalise(check.textIncludes)
          passed = enough && matches.some((element) => normalise(element.textContent ?? '').includes(wanted))
        } else {
          passed = enough
        }
      } else if (check.type === 'style' && check.property) {
        const value = declarationValue(rules, check.selector, check.property)
        if (value !== null) {
          passed = check.valueIncludes ? value.includes(check.valueIncludes.toLowerCase()) : true
        }
      }
    } catch {
      passed = false
    }
    return { id: check.label, label: check.label, passed }
  })
}
