import type { OpenAssistantProps } from '@grafana/assistant';

export const ASSISTANT_PLUGIN_ID = 'grafana-assistant-app';
export const ASSISTANT_CONNECT_COMPONENT_ID = `${ASSISTANT_PLUGIN_ID}/connect/v1`;
export const ASSISTANT_ONBOARDING_PLUGIN_ID = 'grafana-assistant-onboarding-app';
export const ASSISTANT_ONBOARDING_OVERVIEW_COMPONENT_ID = `${ASSISTANT_ONBOARDING_PLUGIN_ID}/plugin-overview/v1`;
export const ASSISTANT_CONNECTION_URL = `/plugins/${ASSISTANT_PLUGIN_ID}?page=connection`;
export const ASSISTANT_ONBOARDING_NAV_COMPONENT_ID = `${ASSISTANT_ONBOARDING_PLUGIN_ID}/nav-onboarding/v1`;

export interface AssistantOverviewProps {
  isInstalled: boolean;
  isConnected: boolean;
  isLoading: boolean;
  isInstalling: boolean;
  canInstall: boolean;
  onInstall: () => void;
}

export interface AssistantConnectComponentProps {
  onConnected?: () => void;
}

export type AssistantOpenOverrides = Omit<Partial<OpenAssistantProps>, 'origin'>;
export type SetupState = 'not-installed' | 'loading' | 'not-connected' | 'connected';
