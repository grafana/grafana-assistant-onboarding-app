import { css, cx } from '@emotion/css';
import { type ReactNode, useId } from 'react';

import { t, Trans } from '@grafana/i18n';

import { FONT_UI, color } from '../../kit/foundations';
import { Badge, BadgeSeparator } from '../../kit/state/Badge';
import { CardArt } from '../../kit/texture/CardArt';
import { type Ink, useInk } from '../../kit/theme';
import { emphasis, overArt, textRole } from '../../kit/typography';
import { INSET, WIDE } from './layout';
import { STEP_ORDER, type StepId, type StepStatus } from './setupState';

/** Seeds the card's dots, so the setup card draws the same art wherever it appears. */
const ART_SEED = 'grafana-assistant-onboarding';

export interface SetupCardProps {
  /** The card's heading: the page title on the Assistant page, a section heading on the plugin's overview. */
  title: string;
  headingLevel: 'h1' | 'h2';
  description: string;
  statuses: Record<StepId, StepStatus>;
  /** The action for each step the reader can take now. */
  actions: Partial<Record<StepId, ReactNode>>;
}

/**
 * The setup card: what Grafana Assistant is and the three steps that turn it on, each showing where it stands. The
 * card art marks it as the one thing on the page made to be acted on.
 */
export function SetupCard({ title, headingLevel: Heading, description, statuses, actions }: SetupCardProps) {
  const ink = useInk();
  const styles = getStyles(ink);
  const headingId = useId();

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <CardArt seed={ART_SEED} />
      <div className={styles.content}>
        <header className={styles.intro}>
          <Heading id={headingId} className={textRole(ink, Heading === 'h1' ? 'pageTitle' : 'heading')}>
            {title}
          </Heading>
          <p className={cx(textRole(ink, 'lead'), overArt(ink), styles.lead)}>{description}</p>
        </header>
        <ol className={styles.steps} aria-label={t('assistant-onboarding.steps-label', 'Setup steps')}>
          {STEP_ORDER.map((step, index) => (
            <li key={step} className={styles.step}>
              <div className={styles.badges}>
                <span className={styles.position}>
                  {t('assistant-onboarding.step.position', 'Step {{current}} of {{total}}', {
                    current: index + 1,
                    total: STEP_ORDER.length,
                  })}
                </span>
                <StatusBadge status={statuses[step]} />
              </div>
              <h3 className={textRole(ink, 'title')}>{stepTitle(step)}</h3>
              <p className={cx(textRole(ink, 'supporting'), overArt(ink))}>
                <StepDescription step={step} status={statuses[step]} ink={ink} />
              </p>
              {actions[step] && <div className={styles.action}>{actions[step]}</div>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The request or conclusion beside a step's position. A step that waits on an earlier one shows nothing more. */
function StatusBadge({ status }: { status: StepStatus }) {
  switch (status) {
    case 'waiting':
      return null;
    case 'yourTurn':
      return (
        <>
          <BadgeSeparator />
          <Badge tone="caution" glyph="pointer" label={t('assistant-onboarding.step.your-turn', 'Your turn')} />
        </>
      );
    case 'needsAdmin':
      return (
        <>
          <BadgeSeparator />
          <Badge tone="caution" glyph="key" label={t('assistant-onboarding.step.needs-admin', 'Needs an admin')} />
        </>
      );
    case 'checking':
      return (
        <>
          <BadgeSeparator />
          <Badge tone="progress" isWorking label={t('assistant-onboarding.step.checking', 'Checking')} />
        </>
      );
    case 'done':
      return (
        <>
          <BadgeSeparator />
          <Badge tone="good" glyph="check" label={t('assistant-onboarding.step.done', 'Done')} />
        </>
      );
  }
}

function stepTitle(step: StepId): string {
  switch (step) {
    case 'install':
      return t('assistant-onboarding.step1.title', 'Install the plugin');
    case 'connect':
      return t('assistant-onboarding.step2.title', 'Connect to Grafana Cloud');
    case 'converse':
      return t('assistant-onboarding.step3.title', 'Start a conversation');
  }
}

/** What a step asks of the reader, worded for where it stands, so a finished step doesn't still give instructions. */
function StepDescription({ step, status, ink }: { step: StepId; status: StepStatus; ink: Ink }) {
  const strong = emphasis(ink);
  if (status === 'done') {
    switch (step) {
      case 'install':
        return t('assistant-onboarding.step1.description-done', 'The Grafana Assistant plugin is installed.');
      case 'connect':
        return t('assistant-onboarding.step2.description-done', 'This instance is connected to Grafana Cloud.');
      case 'converse':
        return t('assistant-onboarding.step3.description', 'Open the Assistant and ask about your data.');
    }
  }
  switch (step) {
    case 'install':
      return status === 'needsAdmin' ? (
        t(
          'assistant-onboarding.step1.description-no-permission',
          'Ask an administrator to install the Grafana Assistant plugin.'
        )
      ) : (
        <Trans i18nKey="assistant-onboarding.step1.description">
          Click <span className={strong}>Install</span> to add the Grafana Assistant plugin to your instance.
        </Trans>
      );
    case 'connect':
      return status === 'checking'
        ? t('assistant-onboarding.step2.description-checking', 'Checking whether this instance is connected…')
        : t(
            'assistant-onboarding.step2.description',
            'Sign in to Grafana Cloud, or create a free account, and connect this instance.'
          );
    case 'converse':
      return (
        <Trans i18nKey="assistant-onboarding.step3.description-open">
          Click the <span className={strong}>Assistant</span> icon in the top bar, then ask about your data sources,
          build queries, or create dashboards.
        </Trans>
      );
  }
}

const getStyles = (ink: Ink) => ({
  card: css({
    position: 'relative',
    isolation: 'isolate',
    overflow: 'clip',
    containerType: 'inline-size',
    borderRadius: 16,
    backgroundColor: color(ink.card),
    boxShadow: ink.cardShadow,
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  }),
  content: css({ position: 'relative' }),
  intro: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    padding: `${INSET}px ${INSET}px 20px`,
  }),
  lead: css({ maxWidth: '68ch' }),
  steps: css({
    display: 'grid',
    gridTemplateColumns: '1fr',
    margin: 0,
    padding: 0,
    listStyle: 'none',
    borderTop: ink.cardDivider,
    [WIDE]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
  }),
  step: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    padding: INSET,
    '& + &': {
      borderTop: ink.cardDivider,
      // The divider takes 1px of the inset, so the text stays on the page's columns.
      [WIDE]: { borderTop: 'none', borderLeft: ink.cardDivider, paddingLeft: INSET - 1 },
    },
  }),
  // Keeps the row at a badge's height, so the titles line up whether or not a step has a status.
  badges: css({ display: 'flex', alignItems: 'center', gap: 8, minHeight: 22, marginBottom: 8 }),
  // The position is a fact, not a state, so it's plain text rather than a badge.
  position: css({
    fontFamily: FONT_UI,
    fontSize: 13,
    lineHeight: '22px',
    fontWeight: 500,
    fontVariantNumeric: 'tabular-nums',
    color: color(ink.supportingOverArt),
  }),
  action: css({ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }),
});
