import { AppPlugin } from '@grafana/data';
import { config } from '@grafana/runtime';

import { AssistantOnboardingPage } from './components/AssistantOnboardingPage/AssistantOnboardingPage';
import { AssistantNavOnboarding } from './components/AssistantOnboardingOverview/AssistantNavOnboarding';
import { AssistantOnboardingOverview } from './components/AssistantOnboardingOverview/AssistantOnboardingOverview';
import { AssistantSidebarOnboarding } from './components/AssistantSidebarOnboarding/AssistantSidebarOnboarding';
import {
  ASSISTANT_PLUGIN_ID,
  ASSISTANT_ONBOARDING_OVERVIEW_EXTENSION_POINT_ID,
  ASSISTANT_ONBOARDING_PAGE_EXTENSION_POINT_ID,
} from './components/AssistantOnboardingOverview/constants';

export const plugin = new AppPlugin().setRootPage(AssistantOnboardingPage);

plugin.addComponent({
  targets: 'grafana/extension-sidebar/v0-alpha',
  title: 'Grafana Assistant',
  description: 'Learn about Grafana Assistant',
  component: AssistantSidebarOnboarding,
});

plugin.addLink({
  targets: 'grafana/extension-sidebar/v0-alpha',
  title: 'Grafana Assistant',
  description: 'Learn about Grafana Assistant',
  configure: () => {
    if (config.apps[ASSISTANT_PLUGIN_ID]) {
      return undefined;
    }

    return {
      title: 'Grafana Assistant',
      description: 'Learn about Grafana Assistant',
    };
  },
  onClick: () => undefined,
});

plugin.addComponent({
  targets: ASSISTANT_ONBOARDING_OVERVIEW_EXTENSION_POINT_ID,
  title: 'Grafana Assistant onboarding overview',
  description: 'Renders the Grafana Assistant plugin overview onboarding flow',
  component: AssistantOnboardingOverview,
});

plugin.addComponent({
  targets: ASSISTANT_ONBOARDING_PAGE_EXTENSION_POINT_ID,
  title: 'Grafana Assistant navigation onboarding',
  description: 'Renders the full-page Grafana Assistant onboarding flow',
  component: AssistantNavOnboarding,
});
