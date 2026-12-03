import { render, screen, within } from '@testing-library/react';
import type { PropsWithChildren } from 'react';

import { config } from '@grafana/runtime';

import { AssistantSidebarOnboarding } from './AssistantSidebarOnboarding';

jest.mock('@grafana/i18n', () => ({
  t: (_key: string, defaultValue: string) => defaultValue,
  Trans: ({ children }: PropsWithChildren) => <>{children}</>,
}));

// The kit draws in the Grafana theme's mode; the sidebar needs nothing else from @grafana/ui.
jest.mock('@grafana/ui', () => ({
  useTheme2: () => ({ isDark: true }),
}));

const mockGet = jest.fn();

jest.mock('@grafana/runtime', () => ({
  config: { pluginAdminEnabled: true, bootData: { user: {} } },
  getBackendSrv: () => ({ get: mockGet }),
  isFetchError: (error: unknown) => typeof error === 'object' && error !== null && 'status' in error,
}));

const mockConfig = jest.mocked(config);

const CATALOG_URL = '/api/gnet/plugins';
const INSTALL_GUIDE_URL = 'https://grafana.com/grafana/plugins/grafana-assistant-app/installation/';

interface Reader {
  canInstall?: boolean;
  isGrafanaAdmin?: boolean;
  pluginAdminEnabled?: boolean;
}

/** Signs in a reader with these rights on an instance with this plugin management setting. */
function signIn({ canInstall = false, isGrafanaAdmin = false, pluginAdminEnabled = true }: Reader) {
  mockConfig.pluginAdminEnabled = pluginAdminEnabled;
  mockConfig.bootData.user = {
    ...mockConfig.bootData.user,
    isGrafanaAdmin,
    permissions: canInstall ? { 'plugins:install': true } : {},
  };
}

function getStatus() {
  const onboarding = screen.getByRole('region', { name: 'About Grafana Assistant' });
  return within(onboarding).getByRole('region', { name: "Assistant isn't set up here yet" });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockGet.mockResolvedValue({ items: [{ slug: 'grafana-assistant-app' }] });
});

describe('AssistantSidebarOnboarding', () => {
  it('links a reader who can install to the plugin page', async () => {
    signIn({ canInstall: true, isGrafanaAdmin: true });
    render(<AssistantSidebarOnboarding />);

    const status = getStatus();
    expect(within(status).getByText(/An administrator installs it and connects it to Grafana Cloud/)).toBeVisible();
    const install = within(status).getByRole('link', { name: 'Install Assistant' });
    expect(install).toHaveAttribute('href', '/plugins/grafana-assistant-app');
    expect(install).not.toHaveAttribute('target');
    expect(mockGet).toHaveBeenCalledWith(CATALOG_URL, { slug: 'grafana-assistant-app' }, undefined, {
      showErrorAlert: false,
    });

    // The link stays once the catalog answers.
    await screen.findByRole('link', { name: 'Install Assistant' });
  });

  it('asks a reader who cannot install to ask an administrator', () => {
    signIn({ canInstall: false });
    render(<AssistantSidebarOnboarding />);

    const status = getStatus();
    expect(within(status).getByText(/Ask an administrator to install it/)).toBeVisible();
    expect(within(status).queryByRole('link')).not.toBeInTheDocument();
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('links to the installation guide when Grafana cannot reach the plugin catalog', async () => {
    const error = { status: 502, isHandled: false };
    mockGet.mockRejectedValue(error);
    signIn({ canInstall: true, isGrafanaAdmin: true });
    render(<AssistantSidebarOnboarding />);

    const guide = await within(getStatus()).findByRole('link', { name: 'Installation guide' });
    expect(guide).toHaveAttribute('href', INSTALL_GUIDE_URL);
    expect(guide).toHaveAttribute('target', '_blank');
    expect(within(getStatus()).getByText(/can't install plugins from the plugin catalog/)).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Install Assistant' })).not.toBeInTheDocument();
    expect(error.isHandled).toBe(true);
  });

  it('links to the installation guide when the plugin catalog does not list the Assistant', async () => {
    mockGet.mockResolvedValue({ items: [] });
    signIn({ canInstall: true, isGrafanaAdmin: true });
    render(<AssistantSidebarOnboarding />);

    expect(await within(getStatus()).findByRole('link', { name: 'Installation guide' })).toHaveAttribute(
      'href',
      INSTALL_GUIDE_URL
    );
    expect(screen.queryByRole('link', { name: 'Install Assistant' })).not.toBeInTheDocument();
  });

  it('links a server administrator to the installation guide when plugin management is off', () => {
    signIn({ isGrafanaAdmin: true, pluginAdminEnabled: false });
    render(<AssistantSidebarOnboarding />);

    const status = getStatus();
    expect(within(status).getByRole('link', { name: 'Installation guide' })).toHaveAttribute('href', INSTALL_GUIDE_URL);
    expect(within(status).queryByRole('link', { name: 'Install Assistant' })).not.toBeInTheDocument();
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('asks other readers to ask an administrator when plugin management is off', () => {
    signIn({ canInstall: true, pluginAdminEnabled: false });
    render(<AssistantSidebarOnboarding />);

    const status = getStatus();
    expect(within(status).getByText(/Ask an administrator to install it/)).toBeVisible();
    expect(within(status).queryByRole('link')).not.toBeInTheDocument();
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('opens each learning resource in a new tab', () => {
    signIn({ canInstall: false });
    render(<AssistantSidebarOnboarding />);

    const resources = within(screen.getByRole('region', { name: 'Learn more' })).getAllByRole('link');

    expect(resources.map((link) => link.getAttribute('href'))).toEqual([
      'https://grafana.com/docs/plugins/grafana-assistant-app/latest/',
      expect.stringContaining('grafana.com/blog/'),
      'https://www.youtube.com/watch?v=UtZkFYUmjrM',
    ]);
    for (const link of resources) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
