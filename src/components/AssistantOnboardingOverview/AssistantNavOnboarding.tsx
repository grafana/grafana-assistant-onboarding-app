import { css } from '@emotion/css';

import { t } from '@grafana/i18n';

import { AssistantOnboardingOverview } from './AssistantOnboardingOverview';
import type { AssistantOverviewProps } from './constants';

/** The Assistant page before the plugin is installed: the onboarding, led by the page's own title. */
export function AssistantNavOnboarding(props: AssistantOverviewProps) {
  return (
    <div className={page}>
      <AssistantOnboardingOverview
        {...props}
        intro={{
          title: t('assistant-onboarding.nav.heading', 'Meet Grafana Assistant'),
          description: t(
            'assistant-onboarding.nav.description',
            'Use AI-powered assistance to investigate issues, query telemetry, build dashboards, and navigate your OSS Grafana instance.'
          ),
          headingLevel: 'h1',
        }}
      />
    </div>
  );
}

const page = css({ display: 'flex', justifyContent: 'center', width: '100%' });
