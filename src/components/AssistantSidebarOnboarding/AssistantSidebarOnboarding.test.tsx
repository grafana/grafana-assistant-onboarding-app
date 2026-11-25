import { render, screen, within } from '@testing-library/react';
import type { AnchorHTMLAttributes, PropsWithChildren, ReactNode } from 'react';

import { AssistantSidebarOnboarding } from './AssistantSidebarOnboarding';

jest.mock('../../vendored/tokens', () => ({
  GlobalCSSVariables: () => null,
}));

jest.mock('../../vendored/icons', () => ({
  ArrowRight: () => null,
  BookOpen: () => null,
  ChevronDown: () => null,
  ExternalLink: () => null,
  Icon: () => <span aria-hidden="true" />,
  Newspaper: () => null,
  Play: () => null,
  Plus: () => null,
  SendHorizontal: () => null,
  SparklesSolid: () => null,
  X: () => null,
}));

jest.mock('@grafana/i18n', () => ({
  t: (_key: string, defaultValue: string) => defaultValue,
  Trans: ({ children }: PropsWithChildren) => <>{children}</>,
}));

jest.mock('@grafana/runtime', () => ({
  config: { theme2: { colors: { mode: 'dark' } } },
}));

jest.mock('@grafana/ui', () => ({
  Alert: ({ title, children, action }: PropsWithChildren<{ action?: ReactNode; title: string }>) => (
    <div role="status" aria-label={title}>
      <div>{title}</div>
      <div>{children}</div>
      {action}
    </div>
  ),
  LinkButton: ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>,
}));

describe('AssistantSidebarOnboarding', () => {
  it('presents the disabled state and learning resources', () => {
    render(<AssistantSidebarOnboarding />);

    const onboarding = screen.getByRole('region', { name: 'About Grafana Assistant' });

    expect(within(onboarding).getByText('Grafana Assistant')).toBeInTheDocument();
    expect(within(onboarding).getByText('Assistant is not enabled here yet.')).toBeInTheDocument();
    expect(
      within(onboarding).getByText('Installation and connection require Grafana administrator permissions.')
    ).toBeInTheDocument();
    expect(within(onboarding).getByText('View-only placeholder')).toBeInTheDocument();
    expect(
      within(onboarding).getByText(
        'This view shows where Assistant will appear. Install Assistant to enable AI-powered help.'
      )
    ).toBeInTheDocument();
    expect(within(onboarding).getByText('Ask me to do something, use @ to add context')).toBeInTheDocument();
    expect(within(onboarding).getByRole('link', { name: 'Install Assistant' })).toHaveAttribute(
      'href',
      '/plugins/grafana-assistant-app'
    );
    expect(within(onboarding).queryByText('What can you do')).not.toBeInTheDocument();
    expect(
      within(onboarding).queryByText(/I can query telemetry, investigate issues, build dashboards/)
    ).not.toBeInTheDocument();

    expect(within(onboarding).getByRole('link', { name: /Documentation/ })).toHaveAttribute(
      'href',
      'https://grafana.com/docs/plugins/grafana-assistant-app/latest/'
    );
    expect(within(onboarding).getByRole('link', { name: /Blog & use cases/ })).toHaveAttribute(
      'href',
      expect.stringContaining('grafana.com/blog/')
    );
    expect(within(onboarding).getByRole('link', { name: /Video demo/ })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=UtZkFYUmjrM'
    );
    expect(within(onboarding).getByText('Assistant')).toBeInTheDocument();
  });

  it('opens every destination in a new tab', () => {
    render(<AssistantSidebarOnboarding />);

    for (const link of screen.getAllByRole('link')) {
      if (link.getAttribute('href') === '/plugins/grafana-assistant-app') {
        expect(link).not.toHaveAttribute('target');
        continue;
      }
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
