import { css } from '@emotion/css';

import type { GrafanaTheme2 } from '@grafana/data';
import { Trans } from '@grafana/i18n';
import { Stack, Text, useStyles2 } from '@grafana/ui';

import { AssistantOnboardingOverview } from './AssistantOnboardingOverview';
import type { AssistantOverviewProps } from './constants';

export function AssistantNavOnboarding(props: AssistantOverviewProps) {
  const styles = useStyles2(getStyles);

  return (
    <div className={styles.page}>
      <Stack direction="column" gap={1}>
        <Text element="h1" variant="h2" weight="medium">
          <Trans i18nKey="assistant-onboarding.nav.heading">Meet Grafana Assistant</Trans>
        </Text>
        <Text color="secondary">
          <Trans i18nKey="assistant-onboarding.nav.description">
            Use AI-powered assistance to investigate issues, query telemetry, build dashboards, and navigate your OSS
            Grafana instance.
          </Trans>
        </Text>
      </Stack>
      <AssistantOnboardingOverview {...props} />
    </div>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(4),
    margin: '0 auto',
    maxWidth: `${theme.breakpoints.values.xl}px`,
    width: '100%',
  }),
});
