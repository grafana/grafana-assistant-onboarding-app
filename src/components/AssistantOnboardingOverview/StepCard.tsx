import { css } from '@emotion/css';
import type { ReactNode } from 'react';

import type { GrafanaTheme2 } from '@grafana/data';
import { t } from '@grafana/i18n';
import { Box, Icon, Stack, Text, useStyles2 } from '@grafana/ui';

import type { SetupState } from './constants';

type StepStatus = 'pending' | 'active' | 'complete';

interface StepCardProps {
  number: number;
  title: string;
  description: string;
  state: StepStatus;
  action?: ReactNode;
}

export function getStepState(setupState: SetupState, step: number): StepStatus {
  if (setupState === 'not-installed') {
    return step === 1 ? 'active' : 'pending';
  }

  if (setupState === 'loading') {
    /* biome-ignore-start lint/style/noNestedTernary: Existing nested ternary retained to keep this rollout small. */
    return step === 1 ? 'complete' : step === 2 ? 'active' : 'pending';
    /* biome-ignore-end lint/style/noNestedTernary: Existing nested ternary retained to keep this rollout small. */
  }

  if (setupState === 'not-connected') {
    /* biome-ignore-start lint/style/noNestedTernary: Existing nested ternary retained to keep this rollout small. */
    return step < 2 ? 'complete' : step === 2 ? 'active' : 'pending';
    /* biome-ignore-end lint/style/noNestedTernary: Existing nested ternary retained to keep this rollout small. */
  }

  return step < 3 ? 'complete' : 'active';
}

export function StepCard({ number, title, description, state, action }: StepCardProps) {
  const styles = useStyles2(getStyles);
  const label =
    state === 'complete'
      ? t('assistant-onboarding.step-card.label-complete', 'Step {{number}}: complete', { number })
      : t('assistant-onboarding.step-card.label', 'Step {{number}}', { number });

  return (
    <Box
      backgroundColor={state === 'active' ? 'secondary' : 'primary'}
      borderColor={state === 'active' ? 'strong' : 'weak'}
      borderStyle="solid"
      padding={2}
      aria-label={label}
    >
      <Stack direction="column" gap={2}>
        <Stack direction="row" alignItems="center" gap={1}>
          <span className={styles.numberBadge}>{state === 'complete' ? <Icon name="check" size="sm" /> : number}</span>
          <Text element="h3" variant="h5" weight="medium">
            {title}
          </Text>
        </Stack>
        <Text color="secondary">{description}</Text>
        {action && <div>{action}</div>}
      </Stack>
    </Box>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  numberBadge: css({
    alignItems: 'center',
    background: theme.colors.background.canvas,
    border: `1px solid ${theme.colors.border.medium}`,
    borderRadius: '50%',
    display: 'inline-flex',
    height: theme.spacing(3),
    justifyContent: 'center',
    minWidth: theme.spacing(3),
    width: theme.spacing(3),
  }),
});
