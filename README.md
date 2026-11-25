# Grafana Assistant Onboarding

Grafana Assistant Onboarding (`grafana-assistant-onboarding-app`) is a small app plugin that Grafana preinstalls. It introduces [Grafana Assistant](https://grafana.com/docs/grafana-cloud/machine-learning/assistant/) on instances that don't have the Assistant plugin yet.

![Grafana with the extension sidebar open on Grafana Assistant: links to the documentation, the blog and a video demo, and an Install Assistant button](docs/sidebar-onboarding.png)

It provides:

- An entry in Grafana's extension sidebar (`grafana/extension-sidebar/v0-alpha`) that explains the Assistant. The entry only shows when the Assistant plugin isn't installed.
- The exposed component `grafana-assistant-onboarding-app/plugin-overview/v1`, which Grafana renders on the Assistant plugin's overview page.
- The exposed component `grafana-assistant-onboarding-app/nav-onboarding/v1`, a full-page onboarding flow.

The plugin is frontend only and needs Grafana 13.2.0 or later.

## Develop

Install the Node version in `.nvmrc` and enable Corepack, so `pnpm` matches the version in `package.json`.

```sh
pnpm install
pnpm run dev        # rebuild dist/ on every change
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build      # production build in dist/
```

To try the plugin, run Grafana with `dist/` mounted as the plugin and nothing else preinstalled:

```sh
docker run --rm -p 3000:3000 \
  -v "$PWD/dist:/var/lib/grafana/plugins/grafana-assistant-onboarding-app:ro" \
  -e GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=grafana-assistant-onboarding-app \
  -e GF_PLUGINS_PREINSTALL_DISABLED=true \
  -e GF_FEATURE_TOGGLES_ENABLE=extensionSidebar \
  grafana/grafana-enterprise:latest
```

## Release

The `Plugins - CD` workflow publishes the plugin to the Grafana plugin catalog. It runs by hand, from `main`, for the `dev`, `ops` or `prod` environment. Bump `version` in `package.json` first: the catalog only accepts a version higher than the last one published.

## License

[GNU Affero General Public License v3.0](LICENSE). Most icons in `src/vendored/icons` derive from Lucide; refer to [NOTICE](NOTICE).
