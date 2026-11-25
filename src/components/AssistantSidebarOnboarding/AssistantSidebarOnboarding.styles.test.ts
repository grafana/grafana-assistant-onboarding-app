/// <reference types="node" />
import { readFileSync } from 'node:fs';
import path from 'node:path';

// The styles name design tokens as var(--…) strings, so the compiler cannot catch a misspelled token.
describe('AssistantSidebarOnboarding styles', () => {
  it('name only token variables that the stylesheet declares', () => {
    const stylesheet = readFileSync(path.resolve(__dirname, '../../vendored/tokens/tokens.css'), 'utf8');
    const declared = new Set(Array.from(stylesheet.matchAll(/(--[\w-]+)\s*:/g), (match) => match[1]));
    const source = readFileSync(path.resolve(__dirname, 'AssistantSidebarOnboarding.styles.ts'), 'utf8');
    const tokens = Array.from(source.matchAll(/var\((--[\w-]+)\)/g), (match) => match[1]).filter(
      (name) => !name.startsWith('--assistant-onboarding-')
    );

    expect(tokens.length).toBeGreaterThan(50);
    expect(tokens.filter((name) => !declared.has(name))).toEqual([]);
  });
});
