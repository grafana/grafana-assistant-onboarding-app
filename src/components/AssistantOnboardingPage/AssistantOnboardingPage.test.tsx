import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren } from 'react';

import type { AppRootProps } from '@grafana/data';
import { config, locationService } from '@grafana/runtime';

import type { AssistantOverviewProps } from '../AssistantOnboardingOverview/constants';
import { AssistantOnboardingPage } from './AssistantOnboardingPage';

jest.mock('@grafana/runtime', () => ({
  config: { apps: {}, bootData: { user: { permissions: {} } } },
  locationService: { push: jest.fn() },
  PluginPage: ({ children }: PropsWithChildren) => <main>{children}</main>,
}));

jest.mock('../AssistantOnboardingOverview/AssistantNavOnboarding', () => ({
  AssistantNavOnboarding: ({ isInstalled, canInstall, onInstall }: AssistantOverviewProps) => (
    <button onClick={onInstall}>
      installed={String(isInstalled)} canInstall={String(canInstall)}
    </button>
  ),
}));

const rootProps = {} as AppRootProps;

describe('AssistantOnboardingPage', () => {
  beforeEach(() => {
    config.apps = {};
    config.bootData.user.permissions = {};
    jest.mocked(locationService.push).mockClear();
  });

  it('lets people who can install plugins install the Assistant from its catalog page', async () => {
    config.bootData.user.permissions = { 'plugins:install': true };
    render(<AssistantOnboardingPage {...rootProps} />);

    await userEvent.click(screen.getByRole('button', { name: 'installed=false canInstall=true' }));

    expect(locationService.push).toHaveBeenCalledWith('/plugins/grafana-assistant-app');
  });

  it('shows that the Assistant is installed and others cannot install it', () => {
    config.apps = { 'grafana-assistant-app': {} as (typeof config.apps)[string] };
    render(<AssistantOnboardingPage {...rootProps} />);

    expect(screen.getByRole('button', { name: 'installed=true canInstall=false' })).toBeInTheDocument();
  });
});
