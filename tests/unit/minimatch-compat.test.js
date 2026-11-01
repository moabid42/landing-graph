import { describe, it, expect } from 'vitest'
import { Linter } from 'eslint'
import react from 'eslint-plugin-react'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import minimatch from '../../packages/minimatch-compat/index.cjs'

describe('patched minimatch compatibility', () => {
  it('supports the callable API and constructor used by lint dependencies', () => {
    expect(minimatch('src/blog/PostPage.jsx', '**/*.{js,jsx}')).toBe(true)
    expect(minimatch('src/styles.css', '**/*.{js,jsx}')).toBe(false)
    const matcher = new minimatch.Minimatch('**/*.js', { dot: true })
    expect(matcher.match('.hidden/config.js')).toBe(true)
    expect(matcher.match('src/App.jsx')).toBe(false)
  })

  it('runs React and accessibility rules that call minimatch directly', () => {
    const messages = new Linter().verify(
      'const view = <label><CustomInput secretValue="x" /></label>',
      {
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
        plugins: { react, 'jsx-a11y': jsxA11y },
        rules: {
          'react/forbid-component-props': [
            'error',
            { forbid: [{ propNamePattern: 'secret*' }] },
          ],
          'jsx-a11y/label-has-associated-control': [
            'error',
            { controlComponents: ['Custom*'] },
          ],
        },
      }
    )
    expect(messages.map((message) => message.ruleId).sort()).toEqual([
      'jsx-a11y/label-has-associated-control',
      'react/forbid-component-props',
    ])
  })
})
