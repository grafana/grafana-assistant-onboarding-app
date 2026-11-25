import hashString from '@emotion/hash';
import { useInsertionEffect, type ReactElement } from 'react';

import type {
  CSSProperties,
  CSSVariablesByColorMode,
  CSSVariablesWithColorMode,
  CSSVariablesWithoutColorMode,
  ThemeColorMode,
} from './types';
import { THEME_COLOR_MODES } from './types';

export type AddCSSVariables = ({
  variables,
  defaultColorMode,
  withoutColorModes,
}:
  | CSSVariablesWithColorMode
  | CSSVariablesWithoutColorMode) => ReactElement | null;

interface StyleRegistryEntry {
  element: HTMLStyleElement;
  refCount: number;
}

const styleRegistry = new Map<string, StyleRegistryEntry>();

/**
 * Renders CSS custom properties as a global <style> tag in the document head,
 * with built-in deduplication: multiple instances with identical variables
 * share a single <style> tag via reference counting.
 *
 * Accepts one of two possible sets of variables:
 *
 * 1. An object keyed by ThemeColorMode, within each element of which
 * should be a key/value pair representing CSS variables and their respective
 * properties, e.g.
 *
 * const cssVariables: CSSVariablesByColorMode = {
 *   dark: {
 *     'container-background-color': '#ff00aa',
 *   },
 *   light: {
 *     'container-background-color': '#330099',
 *   },
 * }
 *
 * 2. An object representing variable names/values:
 *
 * {
 *   'tag-pill-padding': 'var(--spacing-xs)',
 * }
 *
 * For the latter usage, the withoutColorModes prop should be explicitly set to
 * true, and the defaultColorMode omitted.
 *
 * Note that the key for the variable name omits the double-dash prefix used on
 * CSS variables; this is automatically prepended within the function.
 *
 * So full usage would be:
 *
 * <GlobalCSSVariables variables={cssVariables} />
 */
export const GlobalCSSVariables: AddCSSVariables = ({
  variables,
  defaultColorMode = 'light',
  withoutColorModes,
}) => {
  const cssText = withoutColorModes
    ? buildRootRule(variables as CSSProperties)
    : buildColorModeRules(
        variables as CSSVariablesByColorMode,
        defaultColorMode as ThemeColorMode | null,
      );

  const hash = hashString(cssText);

  useInsertionEffect(() => {
    const existing = styleRegistry.get(hash);

    if (existing) {
      existing.refCount++;
    } else {
      const element = document.createElement('style');
      element.setAttribute('data-token-hash', hash);
      element.textContent = cssText;
      document.head.appendChild(element);
      styleRegistry.set(hash, { element, refCount: 1 });
    }

    return () => {
      const entry = styleRegistry.get(hash);
      if (entry) {
        entry.refCount--;
        if (entry.refCount <= 0) {
          entry.element.parentNode?.removeChild(entry.element);
          styleRegistry.delete(hash);
        }
      }
    };
  }, [hash]);

  return null;
};

/**
 * Build CSS declarations from a properties object, prepending `--` to each
 * variable name.
 */
const buildDeclarations = (properties: CSSProperties): string => {
  return Object.entries(properties)
    .map(([name, value]) => {
      if (!value) {
        console.error(`Unable to create CSS variable '--${name}'`);
        return '';
      }
      return `--${name}:${value}`;
    })
    .filter(Boolean)
    .join(';');
};

const buildRootRule = (properties: CSSProperties): string =>
  `:root{${buildDeclarations(properties)}}`;

const buildColorModeRules = (
  variables: CSSVariablesByColorMode,
  defaultColorMode: ThemeColorMode | null,
): string => {
  let css = '';

  for (const colorMode of THEME_COLOR_MODES) {
    const declarations = buildDeclarations(variables[colorMode]);

    if (defaultColorMode !== null && defaultColorMode === colorMode) {
      css += `:root{${declarations}}`;
    }

    css += `[data-color-mode='${colorMode}']{${declarations}}`;
  }

  return css;
};

/**
 * Flush all entries from the style registry and remove their associated DOM
 * nodes. Intended for test teardown only.
 */
export const _resetStyleRegistry = (): void => {
  for (const { element } of styleRegistry.values()) {
    element.parentNode?.removeChild(element);
  }
  styleRegistry.clear();
};
