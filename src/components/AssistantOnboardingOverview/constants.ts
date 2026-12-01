import type { OpenAssistantProps } from '@grafana/assistant';

export const ASSISTANT_PLUGIN_ID = 'grafana-assistant-app';
export const ASSISTANT_CONNECT_COMPONENT_ID = `${ASSISTANT_PLUGIN_ID}/connect/v1`;
// Grafana renders these extension points on the Assistant plugin's overview page and on the Assistant page.
export const ASSISTANT_ONBOARDING_OVERVIEW_EXTENSION_POINT_ID = 'grafana/assistant-onboarding/plugin-overview/v1';
export const ASSISTANT_CONNECTION_URL = `/plugins/${ASSISTANT_PLUGIN_ID}?page=connection`;
export const ASSISTANT_ONBOARDING_PAGE_EXTENSION_POINT_ID = 'grafana/assistant-onboarding/page/v1';
export const GRAFANA_PRICING_URL = 'https://grafana.com/pricing/';
export const ASSISTANT_PRIVACY_DOCS_URL =
  'https://grafana.com/docs/grafana-cloud/platform/grafana-assistant/privacy-and-security/privacy/';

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
