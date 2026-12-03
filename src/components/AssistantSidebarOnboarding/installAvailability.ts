import { useEffect, useState } from 'react';

import { config, getBackendSrv, isFetchError } from '@grafana/runtime';

import { ASSISTANT_PLUGIN_ID } from '../AssistantOnboardingOverview/constants';

/**
 * Whether the reader can install the Assistant from this instance's plugin catalog.
 *
 * - `available`: the reader can install it from the catalog.
 * - `needsAdmin`: only an administrator can install it.
 * - `unavailable`: the reader administers this instance, but it can't install the Assistant from the catalog. Plugin
 *   management is turned off (`plugin_admin_enabled = false`), or Grafana can't reach the catalog.
 */
export type InstallAvailability = 'available' | 'needsAdmin' | 'unavailable';

/** The permission Grafana checks before it installs a plugin. Grafana gives the overview `canInstall` from it. */
const INSTALL_PERMISSION = 'plugins:install';

/**
 * The plugin catalog's list, filtered to the Assistant, through Grafana's grafana.com proxy. The Assistant's own entry
 * is about 1 MB with its readme and versions; this answer is a few KB.
 */
const CATALOG_URL = '/api/gnet/plugins';

interface CatalogList {
  items?: Array<{ slug?: string }>;
}

/** Whether Grafana reaches the plugin catalog and finds the Assistant there, so its plugin page can install it. */
function findAssistantInCatalog(): Promise<boolean> {
  return getBackendSrv()
    .get<CatalogList>(CATALOG_URL, { slug: ASSISTANT_PLUGIN_ID }, undefined, { showErrorAlert: false })
    .then(
      ({ items }) => Boolean(items?.some((item) => item.slug === ASSISTANT_PLUGIN_ID)),
      (error: unknown) => {
        if (isFetchError(error)) {
          error.isHandled = true;
        }
        return false;
      }
    );
}

export function useInstallAvailability(): InstallAvailability {
  const user = config.bootData.user;
  // Grafana grants `plugins:install` to nobody while plugin management is off, but a custom role still can.
  const canInstall = config.pluginAdminEnabled && Boolean(user.permissions?.[INSTALL_PERMISSION]);
  const [isInCatalog, setIsInCatalog] = useState(true);

  useEffect(() => {
    if (!canInstall) {
      return;
    }

    let isCurrent = true;
    void findAssistantInCatalog().then((found) => {
      if (isCurrent) {
        setIsInCatalog(found);
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [canInstall]);

  if (canInstall) {
    // Until the check returns, assume the catalog has the Assistant, as it does on most instances.
    return isInCatalog ? 'available' : 'unavailable';
  }
  // With plugin management off, the server administrator installs plugins on the server instead.
  return !config.pluginAdminEnabled && user.isGrafanaAdmin ? 'unavailable' : 'needsAdmin';
}
