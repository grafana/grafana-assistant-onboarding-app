import { render, screen } from '@testing-library/react';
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

jest.mock('@grafana/ui', () => ({
  Badge: ({ text }: { text: string }) => <span>{text}</span>,
  Box: ({ children, 'aria-label': ariaLabel }: PropsWithChildren<{ 'aria-label'?: string }>) => (
    <div aria-label={ariaLabel}>{children}</div>
  ),
  Button: ({ children, ...props }: PropsWithChildren) => <button {...props}>{children}</button>,
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
  LinkButton: ({ children, href, ...props }: PropsWithChildren<{ href: string }>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  Stack: ({ children }: PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, element: Element = 'span' }: PropsWithChildren<{ element?: 'h1' | 'h2' | 'h3' | 'span' }>) => (
    <Element>{children}</Element>
  ),
  TextLink: ({ children, href }: PropsWithChildren<{ href: string }>) => <a href={href}>{children}</a>,
  useStyles2: () => ({
    container: 'container',
    faqGrid: 'faqGrid',
    numberBadge: 'numberBadge',
    stepsGrid: 'stepsGrid',
    tryQueriesGrid: 'tryQueriesGrid',
    tryQueryButton: 'tryQueryButton',
  }),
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

function renderOverview(props: Partial<AssistantOverviewProps> = {}) {
  return render(<AssistantOnboardingOverview {...defaultProps} {...props} />);
}

describe('AssistantOnboardingOverview', () => {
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

  it('shows the install action before the Assistant plugin is installed', async () => {
    const user = userEvent.setup();
    const onInstall = jest.fn();

    renderOverview({ onInstall });

    await user.click(screen.getByRole('button', { name: 'Install' }));

    expect(onInstall).toHaveBeenCalledTimes(1);
  });

  it('hides the install action when the user cannot install plugins', () => {
    renderOverview({ canInstall: false });

    expect(screen.queryByRole('button', { name: 'Install' })).not.toBeInTheDocument();
    expect(screen.getByText('An administrator needs to install this plugin.')).toBeInTheDocument();
  });

  it('links to the Connection settings tab', () => {
    renderOverview({ isInstalled: true });

    expect(screen.getByRole('link', { name: 'Connect to Grafana Cloud' })).toHaveAttribute(
      'href',
      '/plugins/grafana-assistant-app?page=connection'
    );
  });

  it('renders the exposed connection component when available', () => {
    const InlineConnect = () => <button>Connect to Grafana Cloud</button>;
    mockUsePluginComponent.mockReturnValue({ component: InlineConnect, isLoading: false });

    renderOverview({ isInstalled: true });

    expect(screen.getByRole('button', { name: 'Connect to Grafana Cloud' })).toBeInTheDocument();
  });

  it('opens Assistant from the connected state', async () => {
    const user = userEvent.setup();

    renderOverview({ isInstalled: true, isConnected: true });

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
});

describe('AssistantNavOnboarding', () => {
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

  it('renders the full-page introduction and setup flow', () => {
    render(<AssistantNavOnboarding {...defaultProps} />);

    expect(screen.getByRole('heading', { name: 'Meet Grafana Assistant' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Install' })).toBeInTheDocument();
  });
});
