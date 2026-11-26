import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren } from 'react';

import { useAssistant } from '@grafana/assistant';
import { usePluginComponent } from '@grafana/runtime';

import { AssistantNavOnboarding } from './AssistantNavOnboarding';
import { AssistantOnboardingOverview } from './AssistantOnboardingOverview';
import type { AssistantOverviewProps } from './constants';

jest.mock('@grafana/assistant', () => ({
  useAssistant: jest.fn(),
}));

jest.mock('@grafana/runtime', () => ({
  usePluginComponent: jest.fn(),
}));

// The kit draws in the Grafana theme's mode; the components need nothing else from @grafana/ui.
jest.mock('@grafana/ui', () => ({
  useTheme2: () => ({ isDark: true }),
}));

jest.mock('@grafana/i18n', () => ({
  t: (_key: string, defaultValue: string, values?: Record<string, string | number>) => {
    if (!values) {
      return defaultValue;
    }
    return Object.entries(values).reduce((text, [name, value]) => {
      return text.replace(`{{${name}}}`, String(value));
    }, defaultValue);
  },
  Trans: ({ children }: PropsWithChildren) => <>{children}</>,
}));

const mockUseAssistant = jest.mocked(useAssistant);
const mockUsePluginComponent = jest.mocked(usePluginComponent);
const mockOpenAssistant = jest.fn();

const defaultProps: AssistantOverviewProps = {
  isInstalled: false,
  isConnected: false,
  isLoading: false,
  isInstalling: false,
  canInstall: true,
  onInstall: jest.fn(),
};

const InlineConnect = () => <button>Connect to Grafana Cloud</button>;

function renderOverview(props: Partial<AssistantOverviewProps> = {}) {
  return render(<AssistantOnboardingOverview {...defaultProps} {...props} />);
}

/** The setup step with this title, so a test reads one step's state, description and action together. */
function getStep(title: string) {
  const heading = screen.getByRole('heading', { name: title });
  const step = heading.closest('li');
  if (!step) {
    throw new Error(`No step for ${title}`);
  }
  return within(step);
}

beforeEach(() => {
  jest.clearAllMocks();
  mockUsePluginComponent.mockReturnValue({ component: null, isLoading: false });
  mockUseAssistant.mockReturnValue({
    isLoading: false,
    isAvailable: true,
    openAssistant: mockOpenAssistant,
    closeAssistant: jest.fn(),
    toggleAssistant: jest.fn(),
  });
});

describe('AssistantOnboardingOverview', () => {
  it('asks the reader to install the plugin first', async () => {
    const user = userEvent.setup();
    const onInstall = jest.fn();

    renderOverview({ onInstall });

    const install = getStep('Install the plugin');
    expect(install.getByText('Your turn')).toBeInTheDocument();
    await user.click(install.getByRole('button', { name: 'Install' }));

    expect(onInstall).toHaveBeenCalledTimes(1);
    expect(getStep('Connect to Grafana Cloud').queryByRole('button')).not.toBeInTheDocument();
  });

  it('takes no second click while the plugin installs', async () => {
    const user = userEvent.setup();
    const onInstall = jest.fn();

    renderOverview({ onInstall, isInstalling: true });

    const installing = screen.getByRole('button', { name: 'Installing…' });
    expect(installing).toHaveAttribute('aria-busy', 'true');
    await user.click(installing);

    expect(onInstall).not.toHaveBeenCalled();
  });

  it('says an administrator installs the plugin when the reader cannot', () => {
    renderOverview({ canInstall: false });

    const install = getStep('Install the plugin');
    expect(install.getByText('Needs an admin')).toBeInTheDocument();
    expect(install.getByText('Ask an administrator to install the Grafana Assistant plugin.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Install' })).not.toBeInTheDocument();
  });

  it('shows the connection as checking while the plugin settings load', () => {
    renderOverview({ isInstalled: true, isLoading: true });

    expect(getStep('Install the plugin').getByText('Done')).toBeInTheDocument();
    const connect = getStep('Connect to Grafana Cloud');
    expect(connect.getByText('Checking')).toBeInTheDocument();
    expect(connect.queryByRole('link')).not.toBeInTheDocument();
  });

  it('links to the Connection settings tab', () => {
    renderOverview({ isInstalled: true });

    expect(getStep('Connect to Grafana Cloud').getByRole('link', { name: 'Connect to Grafana Cloud' })).toHaveAttribute(
      'href',
      '/plugins/grafana-assistant-app?page=connection'
    );
  });

  it('renders the exposed connection component when available', () => {
    mockUsePluginComponent.mockReturnValue({ component: InlineConnect, isLoading: false });

    renderOverview({ isInstalled: true });

    const connect = getStep('Connect to Grafana Cloud');
    expect(connect.getByRole('button', { name: 'Connect to Grafana Cloud' })).toBeInTheDocument();
    expect(connect.queryByRole('link')).not.toBeInTheDocument();
  });

  it('opens Assistant from the connected state', async () => {
    const user = userEvent.setup();

    renderOverview({ isInstalled: true, isConnected: true });

    expect(getStep('Connect to Grafana Cloud').getByText('This instance is connected to Grafana Cloud.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Open Assistant' }));

    expect(mockOpenAssistant).toHaveBeenCalledWith({
      origin: 'grafana/plugins/admin/assistant-get-started',
    });
  });

  it('opens Assistant with a suggested prompt', async () => {
    const user = userEvent.setup();

    renderOverview({ isInstalled: true, isConnected: true });

    await user.click(screen.getByRole('button', { name: 'What data sources do I have?' }));

    expect(mockOpenAssistant).toHaveBeenCalledWith({
      origin: 'grafana/plugins/admin/assistant-get-started',
      prompt: 'What data sources do I have?',
      autoSend: true,
    });
  });

  it('offers no prompts before the instance is connected', () => {
    renderOverview({ isInstalled: true });

    expect(screen.queryByRole('heading', { name: 'Try asking' })).not.toBeInTheDocument();
  });

  it('opens an answer about data access in place', async () => {
    const user = userEvent.setup();

    renderOverview();

    const question = screen.getByRole('button', { name: 'Does this work with RBAC?' });
    expect(question).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/respects your existing role-based access control/)).not.toBeVisible();

    await user.click(question);

    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/respects your existing role-based access control/)).toBeVisible();
  });
});

describe('AssistantNavOnboarding', () => {
  it('leads the Assistant page with its title and the setup steps', () => {
    render(<AssistantNavOnboarding {...defaultProps} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Meet Grafana Assistant' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Setup steps' })).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Install' })).toBeInTheDocument();
  });
});
