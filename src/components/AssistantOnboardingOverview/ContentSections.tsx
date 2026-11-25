import { css } from '@emotion/css';

import type { GrafanaTheme2 } from '@grafana/data';
import { t, Trans } from '@grafana/i18n';
import { Badge, Box, Icon, Stack, Text, TextLink, useStyles2 } from '@grafana/ui';

export function ContentSections() {
  return (
    <>
      <IncludedFreePanel />
      <DataAccessSection />
      <CapabilitiesSection />
      <RequirementsSection />
    </>
  );
}

function IncludedFreePanel() {
  return (
    <Stack direction="column" gap={2}>
      <Text element="h2" variant="h4" weight="medium">
        <Trans i18nKey="assistant-onboarding.included-free.heading">Included free, no credit card required</Trans>
      </Text>
      <Box backgroundColor="secondary" borderColor="weak" borderStyle="solid" padding={3}>
        <Stack direction="column" gap={2}>
          <div>
            <Badge
              text={t('assistant-onboarding.included-free.badge', 'Included free')}
              color="green"
              icon="ai-sparkle"
            />
          </div>
          <Text color="secondary">
            <Trans i18nKey="assistant-onboarding.included-free.description">
              Grafana Assistant is provided through Grafana Cloud - including the free forever plan with generous
              limits. Simply connect your OSS instance to a Grafana Cloud account and you can get started right away.
            </Trans>
          </Text>
          <Stack direction="column" gap={1}>
            <FeatureItem
              text={t('assistant-onboarding.included-free.item-team', 'Free access for your team on Grafana Cloud')}
            />
            <FeatureItem
              text={t('assistant-onboarding.included-free.item-usage', 'Generous usage for getting started')}
            />
            <FeatureItem
              text={t(
                'assistant-onboarding.included-free.item-nl',
                'Natural language to PromQL, LogQL, TraceQL, and SQL'
              )}
            />
            <FeatureItem
              text={t('assistant-onboarding.included-free.item-dashboards', 'Dashboard creation and editing')}
            />
            <FeatureItem
              text={t('assistant-onboarding.included-free.item-alerts', 'Alert investigation and troubleshooting')}
            />
            <FeatureItem
              text={t('assistant-onboarding.included-free.item-navigation', 'Navigation and discovery assistance')}
            />
          </Stack>
          <Text color="secondary" variant="bodySmall">
            <Trans i18nKey="assistant-onboarding.included-free.pricing">
              Need more capacity or advanced plan features?{' '}
              <TextLink href="https://grafana.com/pricing/" external>
                View pricing plans
              </TextLink>
            </Trans>
          </Text>
        </Stack>
      </Box>
    </Stack>
  );
}

function DataAccessSection() {
  const styles = useStyles2(getStyles);
  const faqs = [
    {
      question: t('assistant-onboarding.data-access.faq-third-parties-q', 'Is my data sent to third parties?'),
      answer: t(
        'assistant-onboarding.data-access.faq-third-parties-a',
        'No. Queries are processed by Grafana Labs infrastructure. All communication is encrypted in transit.'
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
        'Yes, once an admin has installed the plugin and connected to Cloud, any user in the org can use the Assistant based on their existing permissions.'
      ),
    },
    {
      question: t(
        'assistant-onboarding.data-access.faq-self-managed-q',
        'Is this available for self-managed Grafana OSS?'
      ),
      answer: t(
        'assistant-onboarding.data-access.faq-self-managed-a',
        "Yes. That's exactly what this setup flow is for. Grafana Assistant is provided through Grafana Cloud, but connected to your local instance"
      ),
    },
  ];

  return (
    <Stack direction="column" gap={2}>
      <Text element="h2" variant="h4" weight="medium">
        <Trans i18nKey="assistant-onboarding.data-access.heading">What data does the Assistant access?</Trans>
      </Text>
      <Text color="secondary">
        <Trans i18nKey="assistant-onboarding.data-access.intro">
          The Assistant reads <strong>metadata and schema only</strong>: dashboard names, panel titles, data source
          types, and metric/label names. It never reads your actual metric data or query results.
        </Trans>
      </Text>
      <div className={styles.faqGrid}>
        {faqs.map((faq) => (
          <Box key={faq.question} borderColor="weak" borderStyle="solid" padding={2}>
            <Stack direction="column" gap={1}>
              <Text weight="medium">{faq.question}</Text>
              <Text color="secondary">{faq.answer}</Text>
            </Stack>
          </Box>
        ))}
      </div>
    </Stack>
  );
}

function CapabilitiesSection() {
  const items = [
    t(
      'assistant-onboarding.capabilities.item-analysis',
      'Data analysis and querying: Ask about performance, launch investigations, correlate metrics, logs, traces, profiles, and SQL data.'
    ),
    t(
      'assistant-onboarding.capabilities.item-queries',
      'Query assistance: Build and refine PromQL, LogQL, TraceQL, SQL, and k6 queries with validation.'
    ),
    t(
      'assistant-onboarding.capabilities.item-dashboards',
      'Dashboard management: Create dashboards or refine existing panels, layouts, and variables.'
    ),
    t(
      'assistant-onboarding.capabilities.item-navigation',
      'Navigation and discovery: Find dashboards, data sources, and tools without leaving the conversation.'
    ),
    t(
      'assistant-onboarding.capabilities.item-knowledge',
      'Knowledge and best practices: Get Grafana guidance and observability strategies in context.'
    ),
  ];

  return (
    <Stack direction="column" gap={2}>
      <Text element="h2" variant="h4" weight="medium">
        <Trans i18nKey="assistant-onboarding.capabilities.heading">What Grafana Assistant can do</Trans>
      </Text>
      <Stack direction="column" gap={1}>
        {items.map((item) => (
          <FeatureItem key={item} text={item} />
        ))}
      </Stack>
    </Stack>
  );
}

function RequirementsSection() {
  return (
    <Stack direction="column" gap={2}>
      <Text element="h2" variant="h4" weight="medium">
        <Trans i18nKey="assistant-onboarding.requirements.heading">Requirements</Trans>
      </Text>
      <Stack direction="column" gap={1}>
        <FeatureItem
          text={t(
            'assistant-onboarding.requirements.item-admin',
            'Organization administrator access for installation and Cloud connection'
          )}
        />
        <FeatureItem
          text={t('assistant-onboarding.requirements.item-cloud', 'A Grafana Cloud account, with free tier available')}
        />
        <FeatureItem text={t('assistant-onboarding.requirements.item-version', 'Grafana 13.0.0 or later')} />
      </Stack>
    </Stack>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <Stack direction="row" gap={1} alignItems="center">
      <Icon name="check" size="sm" />
      <Text color="secondary">{text}</Text>
    </Stack>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  faqGrid: css({
    display: 'grid',
    gap: theme.spacing(1),
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    [theme.breakpoints.down('md')]: {
      gridTemplateColumns: '1fr',
    },
  }),
});
