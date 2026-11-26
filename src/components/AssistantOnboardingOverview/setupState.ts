import type { AssistantOverviewProps, SetupState } from './constants';

/** The three setup steps, in the order the reader takes them. */
export type StepId = 'install' | 'connect' | 'converse';

export const STEP_ORDER: readonly StepId[] = ['install', 'connect', 'converse'];

/**
 * Where a step stands for the reader. A setup step waits on the reader rather than running on its own, so it shows a
 * request while it's the reader's turn and the recorded conclusion once it's done.
 *
 * - `waiting`: an earlier step comes first.
 * - `yourTurn`: the reader can take this step now.
 * - `needsAdmin`: the step is next, but only an administrator can take it.
 * - `checking`: Grafana is still checking whether the step is done.
 * - `done`: the step is complete.
 */
export type StepStatus = 'waiting' | 'yourTurn' | 'needsAdmin' | 'checking' | 'done';

export function getSetupState({ isInstalled, isConnected, isLoading }: AssistantOverviewProps): SetupState {
  if (!isInstalled) {
    return 'not-installed';
  }
  if (isConnected) {
    return 'connected';
  }
  if (isLoading) {
    return 'loading';
  }
  return 'not-connected';
}

/** Each step's status for a setup state, so every step agrees with the others. */
export function getStepStatuses(setupState: SetupState, canInstall: boolean): Record<StepId, StepStatus> {
  switch (setupState) {
    case 'not-installed':
      return { install: canInstall ? 'yourTurn' : 'needsAdmin', connect: 'waiting', converse: 'waiting' };
    case 'loading':
      return { install: 'done', connect: 'checking', converse: 'waiting' };
    case 'not-connected':
      return { install: 'done', connect: 'yourTurn', converse: 'waiting' };
    case 'connected':
      return { install: 'done', connect: 'done', converse: 'yourTurn' };
  }
}
