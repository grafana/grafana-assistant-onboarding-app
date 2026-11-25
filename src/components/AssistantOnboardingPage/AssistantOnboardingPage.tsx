import type { AppRootProps } from '@grafana/data';
import { t } from '@grafana/i18n';
import { config, locationService, PluginPage } from '@grafana/runtime';

import { AssistantNavOnboarding } from '../AssistantOnboardingOverview/AssistantNavOnboarding';
import { ASSISTANT_PLUGIN_ID, ASSISTANT_PLUGIN_URL } from '../AssistantOnboardingOverview/constants';

const PLUGINS_INSTALL_PERMISSION = 'plugins:install';

// The plugin's own page shows the full-page onboarding on every Grafana version. Installing happens on the
// Assistant plugin's catalog page, where Grafana runs its own install flow.
export function AssistantOnboardingPage(_props: AppRootProps) {
  return (
    // The onboarding renders its own heading, so the page only names itself in the breadcrumb and the tab.
    <PluginPage pageNav={{ text: t('assistant-onboarding.page.title', 'Grafana Assistant') }} renderTitle={() => null}>
      <AssistantNavOnboarding
        isInstalled={Boolean(config.apps[ASSISTANT_PLUGIN_ID])}
        isConnected={false}
        isLoading={false}
        isInstalling={false}
        canInstall={Boolean(config.bootData.user.permissions?.[PLUGINS_INSTALL_PERMISSION])}
        onInstall={() => locationService.push(ASSISTANT_PLUGIN_URL)}
      />
    </PluginPage>
  );
}
