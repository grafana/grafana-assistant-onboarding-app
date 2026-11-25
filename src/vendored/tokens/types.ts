export type ThemeColorMode = 'light' | 'dark';

export const THEME_COLOR_MODES: ThemeColorMode[] = ['light', 'dark'];

/**
 * Variables accepted by the `GlobalCSSVariables` component. Provides both
 * a per-color-mode variant and a mode-agnostic one. Hooks into the same
 * CSS-variable surface the package emits at build time.
 */
export type CSSVariables = Record<string, string>;

export type CSSVariablesByColorMode = Record<ThemeColorMode, CSSVariables>;

export interface CSSVariablesWithColorMode {
  variables: CSSVariablesByColorMode;
  defaultColorMode?: ThemeColorMode | null;
  withoutColorModes?: false;
}

export interface CSSVariablesWithoutColorMode {
  variables: CSSVariables;
  withoutColorModes: true;
  defaultColorMode?: never;
}

// Re-export the React component's CSSProperties for back-compat.
export type CSSProperties = Record<string, string | number>;
