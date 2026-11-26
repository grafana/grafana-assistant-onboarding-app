import { render, screen, within } from '@testing-library/react';
import type { PropsWithChildren } from 'react';

import { AssistantSidebarOnboarding } from './AssistantSidebarOnboarding';

jest.mock('@grafana/i18n', () => ({
  t: (_key: string, defaultValue: string) => defaultValue,
  Trans: ({ children }: PropsWithChildren) => <>{children}</>,
}));

// The kit draws in the Grafana theme's mode; the sidebar needs nothing else from @grafana/ui.
jest.mock('@grafana/ui', () => ({
  useTheme2: () => ({ isDark: true }),
}));

describe('AssistantSidebarOnboarding', () => {
  it('says the Assistant is not set up and links to its plugin page', () => {
    render(<AssistantSidebarOnboarding />);

    const onboarding = screen.getByRole('region', { name: 'About Grafana Assistant' });
    const status = within(onboarding).getByRole('region', { name: "Assistant isn't set up here yet" });

    expect(within(status).getByText(/An administrator installs it and connects it to Grafana Cloud/)).toBeVisible();
    const install = within(status).getByRole('link', { name: 'Install Assistant' });
    expect(install).toHaveAttribute('href', '/plugins/grafana-assistant-app');
    expect(install).not.toHaveAttribute('target');
  });

  it('opens each learning resource in a new tab', () => {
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
