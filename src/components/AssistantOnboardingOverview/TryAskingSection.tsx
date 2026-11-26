import { css, cx } from '@emotion/css';
import { useId } from 'react';

import { t } from '@grafana/i18n';

import { color, fade } from '../../kit/foundations';
import { Glyph } from '../../kit/Glyph';
import { type Ink, useInk } from '../../kit/theme';
import { textRole } from '../../kit/typography';
import { ArrowRight, MessageSquare } from '../../vendored/icons';
import type { AssistantOpenOverrides } from './constants';

interface TryAskingSectionProps {
  onOpenAssistant: (props?: AssistantOpenOverrides) => void;
  disabled?: boolean;
}

/** Prompts that open the Assistant and send themselves, once the instance is connected. */
export function TryAskingSection({ onOpenAssistant, disabled = false }: TryAskingSectionProps) {
  const ink = useInk();
  const styles = getStyles(ink);
  const headingId = useId();
  const queries = [
    t('assistant-onboarding.try-asking.query-datasources', 'What data sources do I have?'),
    t('assistant-onboarding.try-asking.query-cpu', 'Show me CPU usage across my hosts'),
    t('assistant-onboarding.try-asking.query-dashboard', 'Create a dashboard for my database'),
    t('assistant-onboarding.try-asking.query-promql', 'Help me write a PromQL query for error rate'),
  ];

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={textRole(ink, 'heading')}>
        {t('assistant-onboarding.try-asking.heading', 'Try asking')}
      </h2>
      <div className={styles.grid}>
        {queries.map((query) => (
          <button
            key={query}
            type="button"
            className={styles.prompt}
            disabled={disabled}
            onClick={() => onOpenAssistant({ prompt: query, autoSend: true })}
          >
            <Glyph icon={MessageSquare} size={16} color={ink.icon} />
            <span className={cx(textRole(ink, 'title'), styles.promptText)}>{query}</span>
            <span data-arrow className={styles.arrow}>
              <Glyph icon={ArrowRight} size={16} color={ink.icon} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const getStyles = (ink: Ink) => ({
  section: css({ display: 'flex', flexDirection: 'column', gap: 12 }),
  grid: css({
    display: 'grid',
    gap: 8,
    gridTemplateColumns: '1fr',
    '@container (min-width: 560px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  }),
  prompt: css({
    all: 'unset',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingBlock: 12,
    paddingInline: 14,
    borderRadius: 12,
    backgroundColor: color(ink.card),
    boxShadow: ink.cardShadow,
    cursor: 'pointer',
    ...fade('background-color'),
    '&:hover': { backgroundColor: color(ink.cardHover) },
    '&:hover [data-arrow]': { opacity: 1 },
    '&:focus-visible': { outline: `2px solid ${color(ink.focus)}`, outlineOffset: 2 },
    '&:focus-visible [data-arrow]': { opacity: 1 },
    '&:disabled': { cursor: 'default', opacity: 0.5, backgroundColor: color(ink.card) },
  }),
  promptText: css({ flex: 1, minWidth: 0 }),
  arrow: css({
    display: 'flex',
    flexShrink: 0,
    opacity: 0,
    ...fade('opacity'),
    '@media (hover: none)': { opacity: 1 },
  }),
});
