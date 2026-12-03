import { render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';

import type { AssistantOverviewProps } from './components/AssistantOnboardingOverview/constants';

/** The registrations the plugin makes, without Grafana's AppPlugin, which needs more than Jest loads. */
interface Registration {
  targets: string;
  component?: ComponentType<Partial<AssistantOverviewProps>>;
  configure?: () => unknown;
}

jest.mock('@grafana/data', () => ({
  AppPlugin: class {
    addedComponentConfigs: Registration[] = [];
    addedLinkConfigs: Registration[] = [];
    setRootPage() {
      return this;
    }
    addComponent(registration: Registration) {
      this.addedComponentConfigs.push(registration);
      return this;
    }
    addLink(registration: Registration) {
      this.addedLinkConfigs.push(registration);
      return this;
    }
  },
}));

jest.mock('@grafana/runtime', () => ({
  config: { apps: {} },
}));

// Each component module records that it loaded, so the tests see when the plugin loads it.
const mockLoaded: string[] = [];

jest.mock('./components/AssistantSidebarOnboarding/AssistantSidebarOnboarding', () => {
  mockLoaded.push('sidebar');
  return { AssistantSidebarOnboarding: () => <p>Sidebar onboarding</p> };
});

jest.mock('./components/AssistantOnboardingOverview/AssistantOnboardingOverview', () => {
  mockLoaded.push('overview');
  return {
    AssistantOnboardingOverview: ({ canInstall }: AssistantOverviewProps) => (
      <p>{canInstall ? 'Overview for an installer' : 'Overview for a reader'}</p>
    ),
  };
});

jest.mock('./components/AssistantOnboardingOverview/AssistantNavOnboarding', () => {
  mockLoaded.push('page');
  return {
    AssistantNavOnboarding: ({ canInstall }: AssistantOverviewProps) => (
      <p>{canInstall ? 'Page for an installer' : 'Page for a reader'}</p>
    ),
  };
});

const { config } = jest.requireMock<{ config: { apps: Record<string, unknown> } }>('@grafana/runtime');
const { plugin } = jest.requireActual<{
  plugin: { addedComponentConfigs: Registration[]; addedLinkConfigs: Registration[] };
}>('./module');

function getComponent(target: string) {
  const component = plugin.addedComponentConfigs.find((registration) => registration.targets === target)?.component;
  if (!component) {
    throw new Error(`No component for ${target}`);
  }
  return component;
}

describe('module', () => {
  it('registers the onboarding without loading it', () => {
    expect(plugin.addedComponentConfigs.map((registration) => registration.targets)).toEqual([
      'grafana/extension-sidebar/v0-alpha',
      'grafana/assistant-onboarding/plugin-overview/v1',
      'grafana/assistant-onboarding/page/v1',
    ]);
    expect(mockLoaded).toEqual([]);
  });

  it('loads the sidebar when Grafana first renders it', async () => {
    const Sidebar = getComponent('grafana/extension-sidebar/v0-alpha');
    render(<Sidebar />);

    expect(await screen.findByText('Sidebar onboarding')).toBeVisible();
    expect(mockLoaded).toEqual(['sidebar']);
  });

  it("passes Grafana's props to the overview and the Assistant page", async () => {
    const Overview = getComponent('grafana/assistant-onboarding/plugin-overview/v1');
    const Page = getComponent('grafana/assistant-onboarding/page/v1');
    render(
      <>
        <Overview canInstall />
        <Page canInstall={false} />
      </>
    );

    expect(await screen.findByText('Overview for an installer')).toBeVisible();
    expect(await screen.findByText('Page for a reader')).toBeVisible();
  });

  it('adds the sidebar link only while the Assistant plugin is missing', () => {
    const link = plugin.addedLinkConfigs.find(
      (registration) => registration.targets === 'grafana/extension-sidebar/v0-alpha'
    );

    expect(link?.configure?.()).toEqual({
      title: 'Grafana Assistant',
      description: 'Learn about Grafana Assistant',
    });

    config.apps['grafana-assistant-app'] = {};
    expect(link?.configure?.()).toBeUndefined();
  });
});
