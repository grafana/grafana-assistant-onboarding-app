import { css, cx } from '@emotion/css';

import { ExternalLink, type SVGComponent } from '../../vendored/icons';
import { type ColorName, FONT_UI, LIFT, RING, color, edge, fade } from '../foundations';
import { Glyph } from '../Glyph';
import { WorkingArc } from '../state/WorkingArc';
import { type KitMode, useInk } from '../theme';

export type ButtonVariant = 'standard' | 'primary';
export type ButtonSize = 'small' | 'default';

const SIZE = {
  small: { height: 24, radius: 8, label: 13, icon: 13, iconGap: 4, iconSide: 6, labelSide: 8 },
  default: { height: 32, radius: 10, label: 14, icon: 16, iconGap: 6, iconSide: 10, labelSide: 12 },
} as const;

/** One variant's surface and ink. */
interface VariantStyle {
  fill: string;
  hoverFill: string;
  shadow: string;
  label: ColorName;
  icon: ColorName;
}

/**
 * A standard button is easy to recognize without competing with the content. A primary button is the inverse of the
 * surface it sits on, dark in light mode and light in dark mode, so it belongs to the one action the reader is
 * expected to take next.
 */
const VARIANT: Record<KitMode, Record<ButtonVariant, VariantStyle>> = {
  light: {
    standard: {
      fill: color('white'),
      hoverFill: color('neutral-50'),
      shadow: `${RING}, ${LIFT}`,
      label: 'neutral-900',
      icon: 'neutral-600',
    },
    primary: {
      fill: color('neutral-900'),
      hoverFill: color('neutral-800'),
      shadow: LIFT,
      label: 'white',
      icon: 'neutral-300',
    },
  },
  dark: {
    standard: {
      fill: color('gray-700'),
      hoverFill: color('gray-600'),
      shadow: `${edge('gray-700')}, 0 2px 2px -1px rgb(0 0 0 / 0.24)`,
      label: 'gray-50',
      icon: 'gray-300',
    },
    primary: {
      fill: color('gray-50'),
      hoverFill: color('gray-200'),
      shadow: '0 2px 2px -1px rgb(0 0 0 / 0.24)',
      label: 'gray-950',
      icon: 'gray-600',
    },
  },
};

/** A disabled button keeps its surface and fades its ink, so it reads as unavailable without moving anything. */
const DISABLED: Record<KitMode, Record<ButtonVariant, Partial<VariantStyle>>> = {
  light: {
    standard: { label: 'neutral-400', icon: 'neutral-300' },
    primary: { fill: color('neutral-200'), hoverFill: color('neutral-200'), shadow: 'none', label: 'neutral-500' },
  },
  dark: {
    standard: { label: 'gray-500', icon: 'gray-600' },
    primary: { fill: color('gray-700'), hoverFill: color('gray-700'), shadow: 'none', label: 'gray-500' },
  },
};

interface ButtonBaseProps {
  label: string;
  /** Names the action, such as a download arrow for Install. The same action carries the same icon everywhere. */
  icon?: SVGComponent;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

interface ActionButtonProps extends ButtonBaseProps {
  onClick: () => void;
  /** The action is running: the icon becomes the working arc, the label says what it's doing, such as Installing…. */
  isBusy?: boolean;
  /** Unavailable for now: it keeps its place, fades, and takes no hover. */
  isDisabled?: boolean;
  href?: never;
}

interface LinkButtonProps extends ButtonBaseProps {
  /** Goes to this address. */
  href: string;
  /** Opens elsewhere, in a new tab, with the external-link glyph after the label. */
  isExternal?: boolean;
  onClick?: never;
  isBusy?: never;
  isDisabled?: never;
}

export type ButtonProps = ActionButtonProps | LinkButtonProps;

/** A button in one of the kit's variants. With `href` it is a link styled as a button, since navigation uses links. */
export const Button = (props: ButtonProps) => {
  const { mode, focus } = useInk();
  const { label, icon, variant = 'standard', size = 'default' } = props;
  const s = SIZE[size];
  // A busy button keeps its look and says what it's doing, but takes no clicks, so a request isn't sent twice.
  const isBusy = props.isBusy === true;
  const isDisabled = props.isDisabled === true;
  const resting: VariantStyle = { ...VARIANT[mode][variant], ...(isDisabled ? DISABLED[mode][variant] : {}) };
  const v: VariantStyle = isDisabled || isBusy ? { ...resting, hoverFill: resting.fill } : resting;
  const isExternal = props.href !== undefined && props.isExternal === true;

  const className = cx(
    css({
      all: 'unset',
      boxSizing: 'border-box',
      display: 'inline-flex',
      flexShrink: 0,
      alignItems: 'center',
      gap: s.iconGap,
      height: s.height,
      paddingLeft: icon ? s.iconSide : s.labelSide,
      paddingRight: isExternal ? s.iconSide : s.labelSide,
      borderRadius: s.radius,
      backgroundColor: v.fill,
      boxShadow: v.shadow,
      cursor: isDisabled || isBusy ? 'default' : 'pointer',
      textDecoration: 'none',
      ...fade('background-color'),
      '&:hover': { backgroundColor: v.hoverFill, textDecoration: 'none' },
      '&:focus-visible': { outline: `2px solid ${color(focus)}`, outlineOffset: 2 },
    })
  );

  const content = (
    <>
      {isBusy && <WorkingArc size={s.icon} ink={v.icon} />}
      {icon && !isBusy && <Glyph icon={icon} size={s.icon} color={v.icon} />}
      <span
        className={css({
          fontFamily: FONT_UI,
          letterSpacing: 'normal',
          fontSize: s.label,
          fontWeight: 500,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          color: color(v.label),
        })}
      >
        {label}
      </span>
      {isExternal && <Glyph icon={ExternalLink} size={s.icon} color={v.icon} />}
    </>
  );

  if (props.href !== undefined) {
    return (
      <a
        href={props.href}
        className={className}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={isDisabled || isBusy}
      aria-busy={isBusy || undefined}
      className={className}
    >
      {content}
    </button>
  );
};
