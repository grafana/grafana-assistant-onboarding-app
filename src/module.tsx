import { lazy, Suspense } from 'react';

import { AppPlugin, type AppRootProps } from '@grafana/data';
import { config } from '@grafana/runtime';

import {
  ASSISTANT_PLUGIN_ID,
  ASSISTANT_ONBOARDING_OVERVIEW_EXTENSION_POINT_ID,
  ASSISTANT_ONBOARDING_PAGE_EXTENSION_POINT_ID,
  type AssistantOverviewProps,
} from './components/AssistantOnboardingOverview/constants';

// Grafana loads this module on every page to run the sidebar link's `configure`, so the module holds only the
// registrations. Each component loads the first time Grafana renders it: the sidebar when someone opens it, the
// onboarding on the Assistant page and the Assistant plugin's overview, which share their code and so one chunk.
const SidebarOnboarding = lazy(() =>
  import(/* webpackChunkName: "sidebar" */ './components/AssistantSidebarOnboarding/AssistantSidebarOnboarding').then(
    (m) => ({ default: m.AssistantSidebarOnboarding })
  )
);
const OnboardingOverview = lazy(() =>
  import(
    /* webpackChunkName: "onboarding" */ './components/AssistantOnboardingOverview/AssistantOnboardingOverview'
  ).then((m) => ({ default: m.AssistantOnboardingOverview }))
);
const NavOnboarding = lazy(() =>
  import(/* webpackChunkName: "onboarding" */ './components/AssistantOnboardingOverview/AssistantNavOnboarding').then(
    (m) => ({ default: m.AssistantNavOnboarding })
  )
);

// Grafana doesn't wrap extensions in Suspense, so each one waits for its code inside its own boundary rather than
// suspending the Grafana page around it.
function AssistantSidebarOnboarding() {
  return (
    <Suspense fallback={null}>
      <SidebarOnboarding />
    </Suspense>
  );
}

function AssistantOnboardingOverview(props: AssistantOverviewProps) {
  return (
    <Suspense fallback={null}>
      <OnboardingOverview {...props} />
    </Suspense>
  );
}

function AssistantNavOnboarding(props: AssistantOverviewProps) {
  return (
    <Suspense fallback={null}>
      <NavOnboarding {...props} />
    </Suspense>
  );
}

const RootPage = (_props: AppRootProps) => null;

export const plugin = new AppPlugin().setRootPage(RootPage);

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
