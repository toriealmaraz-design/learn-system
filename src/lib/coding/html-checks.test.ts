import { describe, expect, it } from 'vitest'
import { HTML_CHALLENGES } from '../../content/coding'
import { evaluateHtmlChecks, parseStyleRules } from './html-checks'

const solutions: Record<string, string> = {
  'html-heading': `<!doctype html><html><body><h1>My Study Page</h1><p>This is my page about me.</p></body></html>`,
  'html-list': `<!doctype html><html><body><h1>Today I learned</h1><ul><li>Plants need light</li><li>Places have value</li><li>Stories have an end</li></ul></body></html>`,
  'html-table': `<!doctype html><html><body><table><tr><th>Subject</th><th>Score</th></tr><tr><td>Maths</td><td>80</td></tr><tr><td>Science</td><td>75</td></tr></table></body></html>`,
  'html-style': `<!doctype html><html><head><style>h1 { color: #ffd60a; text-align: center; }</style></head><body><h1>My Study Page</h1><p>Hello.</p></body></html>`,
  'html-card': `<!doctype html><html><head><style>.card { padding: 12px; border: 2px solid #000; }</style></head><body><div class="card"><h2>Title</h2><p>Some words.</p></div></body></html>`,
}

describe('parseStyleRules', () => {
  it('reads selectors, declaration lists and ignores comments', () => {
    const rules = parseStyleRules(`/* note */ h1, .title { color: RED; margin: 0 auto }`)
    expect(rules).toHaveLength(1)
    expect(rules[0].selectors).toEqual(['h1', '.title'])
    expect(rules[0].declarations.get('color')).toBe('red')
  })
})

describe('html challenges', () => {
  for (const challenge of HTML_CHALLENGES) {
    it(`can be passed: ${challenge.title}`, () => {
      const outcomes = evaluateHtmlChecks(solutions[challenge.id], challenge.tests)
      expect(outcomes.every((outcome) => outcome.passed), JSON.stringify(outcomes)).toBe(true)
    })

    it(`does not start out solved: ${challenge.title}`, () => {
      const outcomes = evaluateHtmlChecks(challenge.starter, challenge.tests)
      expect(outcomes.some((outcome) => !outcome.passed)).toBe(true)
    })
  }

  it('is strict about text and counts', () => {
    const heading = HTML_CHALLENGES[0]
    const wrongText = evaluateHtmlChecks('<h1>Goodbye</h1><p>Text</p>', heading.tests)
    expect(wrongText.find((outcome) => outcome.label.includes('says'))?.passed).toBe(false)

    const list = HTML_CHALLENGES[1]
    const twoItems = evaluateHtmlChecks('<ul><li>One</li><li>Two</li></ul>', list.tests)
    expect(twoItems.find((outcome) => outcome.label.includes('three'))?.passed).toBe(false)
  })

  it('accepts shorthand or longhand for style properties', () => {
    const card = HTML_CHALLENGES[4]
    const html = `<style>.card { padding-top: 10px; border-width: 2px; border-style: solid; }</style>
      <div class="card"><h2>Hi</h2><p>There</p></div>`
    const outcomes = evaluateHtmlChecks(html, card.tests)
    expect(outcomes.every((outcome) => outcome.passed)).toBe(true)
  })

  it('does not find matches inside comments', () => {
    const rules = parseStyleRules('/* h1 { color: red; } */ .other { color: blue; }')
    expect(rules).toHaveLength(1)
    expect(rules[0].selectors).toEqual(['.other'])
    expect(rules[0].declarations.get('color')).toBe('blue')
  })
})
