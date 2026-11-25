import { css } from '@emotion/css';

import { useAssistant } from '@grafana/assistant';
import type { GrafanaTheme2 } from '@grafana/data';
import { t, Trans } from '@grafana/i18n';
import { usePluginComponent } from '@grafana/runtime';
import { Button, LinkButton, Stack, Text, useStyles2 } from '@grafana/ui';

import { ContentSections } from './ContentSections';
import {
  ASSISTANT_CONNECT_COMPONENT_ID,
  ASSISTANT_CONNECTION_URL,
  type AssistantConnectComponentProps,
  type AssistantOpenOverrides,
  type AssistantOverviewProps,
  type SetupState,
} from './constants';
import { StepCard, getStepState } from './StepCard';
import { TryAskingSection } from './TryAskingSection';

function getSetupState({ isInstalled, isConnected, isLoading }: AssistantOverviewProps): SetupState {
  if (!isInstalled) {
    return 'not-installed';
  }
  if (isConnected) {
    return 'connected';
  }
  if (isLoading) {
    return 'loading';
  }
  return 'not-connected';
}

export function AssistantOnboardingOverview(props: AssistantOverviewProps) {
  const styles = useStyles2(getStyles);
  const { openAssistant } = useAssistant();
  const { component: AssistantConnect } =
    usePluginComponent<AssistantConnectComponentProps>(ASSISTANT_CONNECT_COMPONENT_ID);
  const state = getSetupState(props);
  const assistantAvailable = Boolean(openAssistant);

  const handleOpenAssistant = (overrides?: AssistantOpenOverrides) => {
    openAssistant?.({
      origin: 'grafana/plugins/admin/assistant-get-started',
      ...overrides,
    });
  };

  return (
    <div className={styles.container}>
      <Stack direction="column" gap={2}>
        <Text element="h2" variant="h4" weight="medium">
          <Trans i18nKey="assistant-onboarding.steps-heading">Set up in 3 steps</Trans>
        </Text>
        <div className={styles.stepsGrid} aria-label={t('assistant-onboarding.steps-label', 'Setup steps')}>
          <StepCard
            number={1}
            title={t('assistant-onboarding.step1.title', 'Install the plugin')}
            description={
              !props.canInstall && state === 'not-installed'
                ? t(
                    'assistant-onboarding.step1.description-no-permission',
                    'An administrator needs to install this plugin.'
                  )
                : t(
                    'assistant-onboarding.step1.description',
                    "You're already here! Click Install to add the Grafana Assistant plugin to your instance."
                  )
            }
            state={getStepState(state, 1)}
            action={
              state === 'not-installed' && props.canInstall ? (
                <Button size="sm" onClick={props.onInstall} disabled={props.isInstalling}>
                  {props.isInstalling
                    ? t('assistant-onboarding.step1.installing', 'Installing...')
                    : t('assistant-onboarding.step1.install', 'Install')}
                </Button>
              ) : undefined
            }
          />
          <StepCard
            number={2}
            title={t('assistant-onboarding.step2.title', 'Connect to Grafana Cloud')}
            description={t(
              'assistant-onboarding.step2.description',
              'Sign in or create a free Grafana Cloud account to enable AI-powered assistance.'
            )}
            state={getStepState(state, 2)}
            action=/* biome-ignore-start lint/style/noNestedTernary: Existing nested ternary retained to keep this rollout small. */ {
              getStepState(state, 2) === 'active' ? (
                AssistantConnect ? (
                  <AssistantConnect onConnected={() => window.location.reload()} />
                ) : (
                  <LinkButton size="sm" href={ASSISTANT_CONNECTION_URL}>
                    <Trans i18nKey="assistant-onboarding.step2.connect">Connect to Grafana Cloud</Trans>
                  </LinkButton>
                )
              ) : undefined
            } /* biome-ignore-end lint/style/noNestedTernary: Existing nested ternary retained to keep this rollout small. */
          />
          <StepCard
            number={3}
            title={t('assistant-onboarding.step3.title', 'Start a conversation')}
            description={t(
              'assistant-onboarding.step3.description',
              'Click the Assistant icon in the sidebar. Ask about your data sources, build queries, or create dashboards.'
            )}
            state={getStepState(state, 3)}
            action={
              getStepState(state, 3) === 'active' ? (
                <Button size="sm" onClick={() => handleOpenAssistant()} disabled={!assistantAvailable}>
                  <Trans i18nKey="assistant-onboarding.step3.open">Open Assistant</Trans>
                </Button>
              ) : undefined
            }
          />
        </div>
      </Stack>

      {state === 'connected' && (
        <TryAskingSection onOpenAssistant={handleOpenAssistant} disabled={!assistantAvailable} />
      )}

      <ContentSections />
    </div>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(4),
    maxWidth: `${theme.breakpoints.values.xl}px`,
    width: '100%',
  }),
  stepsGrid: css({
    display: 'grid',
    gap: theme.spacing(2),
    gridTemplateColumns: '1fr',
    [`@container (min-width: ${theme.breakpoints.values.md}px)`]: {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    },
  }),
});
