import { css, cx } from '@emotion/css';
import { type ReactNode, useId } from 'react';

import { t, Trans } from '@grafana/i18n';

import { Button } from '../../kit/button/Button';
import { Disclosure } from '../../kit/Disclosure';
import { FONT_UI, color } from '../../kit/foundations';
import { Glyph } from '../../kit/Glyph';
import { type Ink, useInk } from '../../kit/theme';
import { emphasis, textRole } from '../../kit/typography';
import { ChartLine, CodeXml, Compass, LayoutDashboard, Lightbulb, type SVGComponent } from '../../vendored/icons';
import { ASSISTANT_PRIVACY_DOCS_URL, GRAFANA_PRICING_URL } from './constants';
import { WIDE, columns, spanTwo } from './layout';

/** What the reader might look at before setting up: what the Assistant does, what it costs, needs and reads. */
export function ContentSections() {
  return (
    <>
      <CapabilitiesSection />
      <PlanAndRequirements />
      <DataAccessSection />
    </>
  );
}

function Section({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  const ink = useInk();
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cx(css({ display: 'flex', flexDirection: 'column', gap: 12 }), className)}
    >
      <h2 id={headingId} className={textRole(ink, 'heading')}>
        {title}
      </h2>
      {children}
    </section>
  );
}

interface Capability {
  icon: SVGComponent;
  title: string;
  description: string;
}

function CapabilitiesSection() {
  const ink = useInk();
  const styles = getStyles(ink);
  const capabilities: Capability[] = [
    {
      icon: ChartLine,
      title: t('assistant-onboarding.capabilities.analysis-title', 'Data analysis and querying'),
      description: t(
        'assistant-onboarding.capabilities.analysis-description',
        'Ask about performance, launch investigations, and correlate metrics, logs, traces, profiles, and SQL data.'
      ),
    },
    {
      icon: CodeXml,
      title: t('assistant-onboarding.capabilities.queries-title', 'Query assistance'),
      description: t(
        'assistant-onboarding.capabilities.queries-description',
        'Build and refine PromQL, LogQL, TraceQL, SQL, and k6 queries with validation.'
      ),
    },
    {
      icon: LayoutDashboard,
      title: t('assistant-onboarding.capabilities.dashboards-title', 'Dashboard management'),
      description: t(
        'assistant-onboarding.capabilities.dashboards-description',
        'Create dashboards or refine existing panels, layouts, and variables.'
      ),
    },
    {
      icon: Compass,
      title: t('assistant-onboarding.capabilities.navigation-title', 'Navigation and discovery'),
      description: t(
        'assistant-onboarding.capabilities.navigation-description',
        'Find dashboards, data sources, and tools without leaving the conversation.'
      ),
    },
    {
      icon: Lightbulb,
      title: t('assistant-onboarding.capabilities.knowledge-title', 'Knowledge and best practices'),
      description: t(
        'assistant-onboarding.capabilities.knowledge-description',
        'Get Grafana guidance and observability strategies in context.'
      ),
    },
  ];

  return (
    <Section title={t('assistant-onboarding.capabilities.heading', 'What Grafana Assistant can do')}>
      <ul className={styles.capabilities}>
        {capabilities.map((capability) => (
          <li key={capability.title} className={styles.capability}>
            <span className={styles.capabilityIcon}>
              <Glyph icon={capability.icon} size={16} color={ink.icon} />
            </span>
            <span className={styles.capabilityText}>
              <span className={textRole(ink, 'title')}>{capability.title}</span>
              <span className={textRole(ink, 'supporting')}>{capability.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function PlanAndRequirements() {
  const ink = useInk();
  const styles = getStyles(ink);
  // Short values, since a labeled value is set in the strong value style. What the administrator does is in the steps.
  const requirements = [
    {
      label: t('assistant-onboarding.requirements.access-label', 'Access'),
      value: t('assistant-onboarding.requirements.access', 'Organization administrator'),
    },
    {
      label: t('assistant-onboarding.requirements.account-label', 'Account'),
      value: t('assistant-onboarding.requirements.account', 'Grafana Cloud, including the free plan'),
    },
    {
      label: t('assistant-onboarding.requirements.version-label', 'Grafana'),
      value: t('assistant-onboarding.requirements.version', '13.0.0 or later'),
    },
  ];

  return (
    <div className={styles.planAndRequirements}>
      <Section
        className={spanTwo}
        title={t('assistant-onboarding.included-free.heading', 'Included free, no credit card required')}
      >
        <p className={styles.prose}>
          {t(
            'assistant-onboarding.included-free.description',
            'Grafana Assistant runs on Grafana Cloud, and the free plan includes it. Connect this instance to a Grafana Cloud account to start using it.'
          )}
        </p>
        <div>
          <Button
            size="small"
            href={GRAFANA_PRICING_URL}
            isExternal
            label={t('assistant-onboarding.included-free.pricing', 'View pricing plans')}
          />
        </div>
      </Section>
      <Section title={t('assistant-onboarding.requirements.heading', 'Requirements')}>
        <dl className={styles.fields}>
          {requirements.map((requirement) => (
            <div key={requirement.label} className={styles.field}>
              <dt className={styles.fieldLabel}>{requirement.label}</dt>
              <dd className={styles.fieldValue}>{requirement.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}

function DataAccessSection() {
  const ink = useInk();
  const styles = getStyles(ink);
  const faqs = [
    {
      question: t('assistant-onboarding.data-access.faq-third-parties-q', 'Is my data sent to third parties?'),
      answer: t(
        'assistant-onboarding.data-access.faq-third-parties-a',
        "Only to the model provider. Requests go to Anthropic's Claude models through Anthropic, Google Vertex AI, or Amazon Bedrock, with zero retention, and are never used to train models. All communication is encrypted in transit."
      ),
    },
    {
      question: t('assistant-onboarding.data-access.faq-rbac-q', 'Does this work with RBAC?'),
      answer: t(
        'assistant-onboarding.data-access.faq-rbac-a',
        'Yes. The Assistant respects your existing role-based access control. Users only see resources they have access to.'
      ),
    },
    {
      question: t('assistant-onboarding.data-access.faq-non-admin-q', 'Can non-admin users use it?'),
      answer: t(
        'assistant-onboarding.data-access.faq-non-admin-a',
        'Yes. Once an administrator has installed the plugin and connected it to Grafana Cloud, anyone in the organization can use the Assistant within their existing permissions.'
      ),
    },
    {
      question: t(
        'assistant-onboarding.data-access.faq-self-managed-q',
        'Is this available for self-managed Grafana OSS?'
      ),
      answer: t(
        'assistant-onboarding.data-access.faq-self-managed-a',
        "Yes. That's what this setup is for. Grafana Assistant is provided through Grafana Cloud and connects to your own instance."
      ),
    },
  ];

  return (
    <Section title={t('assistant-onboarding.data-access.heading', 'What data does the Assistant access?')}>
      <div className={columns}>
        <div className={spanTwo}>
          <p className={styles.prose}>
            <Trans i18nKey="assistant-onboarding.data-access.intro">
              The Assistant reads <span className={emphasis(ink)}>only what you already have access to</span>:
              dashboards, data sources, and the results of the queries it runs for you. It sends the language model only
              the context each request needs.
            </Trans>
          </p>
          <div className={styles.faqs}>
            {faqs.map((faq) => (
              <Disclosure key={faq.question} title={faq.question}>
                {faq.answer}
              </Disclosure>
            ))}
          </div>
          <div className={styles.docsLink}>
            <Button
              size="small"
              href={ASSISTANT_PRIVACY_DOCS_URL}
              isExternal
              label={t('assistant-onboarding.data-access.privacy-docs', 'Read about privacy and security')}
            />
          </div>
        </div>
      </div>
    </Section>
  );
}

const getStyles = (ink: Ink) => ({
  capabilities: cx(
    columns,
    css({
      rowGap: 20,
      margin: 0,
      padding: 0,
      listStyle: 'none',
      '@container (min-width: 560px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      [WIDE]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    })
  ),
  // The glyph starts on the column's text edge, like the step text above it, centered on the title's 22px line.
  capability: css({ display: 'flex', gap: 12, minWidth: 0 }),
  capabilityIcon: css({ display: 'flex', alignItems: 'center', height: 22, flexShrink: 0 }),
  capabilityText: css({ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }),
  planAndRequirements: cx(columns, css({ rowGap: 40 })),
  prose: cx(textRole(ink, 'supporting'), css({ maxWidth: '68ch' })),
  fields: css({
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
    columnGap: 24,
    rowGap: 10,
    margin: 0,
  }),
  // Each row's label and value join the parent grid, so every label shares one column and every value one edge.
  field: css({ display: 'contents' }),
  fieldLabel: css({ fontFamily: FONT_UI, fontSize: 14, lineHeight: '22px', color: color(ink.supporting) }),
  fieldValue: css({
    margin: 0,
    fontFamily: FONT_UI,
    fontSize: 14,
    lineHeight: '22px',
    fontWeight: 500,
    color: color(ink.title),
  }),
  // The questions take two step columns, so each chevron stays near its question.
  faqs: css({ display: 'flex', flexDirection: 'column', marginTop: 16 }),
  docsLink: css({ marginTop: 16 }),
});
