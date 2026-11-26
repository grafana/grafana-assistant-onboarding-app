import { css } from '@emotion/css';
import type { ReactNode } from 'react';

import { useAssistant } from '@grafana/assistant';
import { t } from '@grafana/i18n';
import { usePluginComponent } from '@grafana/runtime';

import { Button } from '../../kit/button/Button';
import { Download, Plug, Sparkles } from '../../vendored/icons';
import { ContentSections } from './ContentSections';
import {
  ASSISTANT_CONNECT_COMPONENT_ID,
  ASSISTANT_CONNECTION_URL,
  type AssistantConnectComponentProps,
  type AssistantOpenOverrides,
  type AssistantOverviewProps,
} from './constants';
import { SetupCard } from './SetupCard';
import { INSET } from './layout';
import { getSetupState, getStepStatuses, type StepId } from './setupState';
import { TryAskingSection } from './TryAskingSection';

const ASSISTANT_ORIGIN = 'grafana/plugins/admin/assistant-get-started';

export interface OnboardingContentProps extends AssistantOverviewProps {
  /** The setup card's heading and lead, which the Assistant page makes its page title. */
  intro?: { title: string; description: string; headingLevel: 'h1' | 'h2' };
}

/**
 * The onboarding the Assistant plugin's overview shows before the plugin is set up: the setup card, prompts to try
 * once it's connected, and what the reader might look at before deciding.
 */
export function AssistantOnboardingOverview({ intro, ...props }: OnboardingContentProps) {
  const { openAssistant } = useAssistant();
  const { component: AssistantConnect } =
    usePluginComponent<AssistantConnectComponentProps>(ASSISTANT_CONNECT_COMPONENT_ID);
  const setupState = getSetupState(props);
  const statuses = getStepStatuses(setupState, props.canInstall);
  const isAssistantAvailable = openAssistant !== undefined;

  const handleOpenAssistant = (overrides?: AssistantOpenOverrides) => {
    openAssistant?.({ origin: ASSISTANT_ORIGIN, ...overrides });
  };

  const actions: Partial<Record<StepId, ReactNode>> = {};
  if (statuses.install === 'yourTurn') {
    actions.install = (
      <Button
        variant="primary"
        icon={Download}
        label={
          props.isInstalling
            ? t('assistant-onboarding.step1.installing', 'Installing…')
            : t('assistant-onboarding.step1.install', 'Install')
        }
        isBusy={props.isInstalling}
        onClick={props.onInstall}
      />
    );
  }
  if (statuses.connect === 'yourTurn') {
    actions.connect = AssistantConnect ? (
      <AssistantConnect onConnected={() => window.location.reload()} />
    ) : (
      <Button
        variant="primary"
        icon={Plug}
        href={ASSISTANT_CONNECTION_URL}
        label={t('assistant-onboarding.step2.connect', 'Connect to Grafana Cloud')}
      />
    );
  }
  if (statuses.converse === 'yourTurn') {
    actions.converse = (
      <Button
        variant="primary"
        icon={Sparkles}
        label={t('assistant-onboarding.step3.open', 'Open Assistant')}
        isDisabled={!isAssistantAvailable}
        onClick={() => handleOpenAssistant()}
      />
    );
  }

  return (
    <div className={container}>
      <SetupCard
        title={intro?.title ?? t('assistant-onboarding.steps-heading', 'Set up in 3 steps')}
        description={
          intro?.description ??
          t(
            'assistant-onboarding.steps-description',
            'Install the plugin, connect this instance to Grafana Cloud, and start asking questions about your data.'
          )
        }
        headingLevel={intro?.headingLevel ?? 'h2'}
        statuses={statuses}
        actions={actions}
      />
      <div className={sections}>
        {setupState === 'connected' && (
          <TryAskingSection onOpenAssistant={handleOpenAssistant} disabled={!isAssistantAvailable} />
        )}
        <ContentSections />
      </div>
    </div>
  );
}

const container = css({
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  gap: 48,
  width: '100%',
  maxWidth: 1200,
  paddingBottom: 32,
});

// The sections under the setup card start their text where the card's text starts.
const sections = css({ display: 'flex', flexDirection: 'column', gap: 48, paddingInline: INSET });
