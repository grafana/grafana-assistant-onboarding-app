# Grafana Assistant Onboarding

Grafana Assistant Onboarding (`grafana-assistantonboarding-app`) is a small app plugin that Grafana preinstalls. It introduces [Grafana Assistant](https://grafana.com/docs/grafana-cloud/machine-learning/assistant/) on instances that don't have the Assistant plugin yet.

![The Assistant page in Grafana without the Assistant plugin: a setup card titled Meet Grafana Assistant with its three steps, followed by what the Assistant can do](docs/onboarding-page.png)

It provides:

- An entry in Grafana's extension sidebar (`grafana/extension-sidebar/v0-alpha`) that explains the Assistant. The entry only shows when the Assistant plugin isn't installed.
- A component for the `grafana/assistant-onboarding/plugin-overview/v1` extension point, which Grafana renders on the Assistant plugin's overview page.
- A component for the `grafana/assistant-onboarding/page/v1` extension point: the full-page onboarding that Grafana shows on the **Assistant** page.

The plugin is frontend only and needs Grafana 13.2.0 or later. The overview and the Assistant page need Grafana 13.4.0 or later, which defines their extension points. Until 13.4.0 is released, Grafana's nightly build has them.

## Run Grafana with the plugin

`docker-compose.yaml` starts an empty Grafana with only this plugin installed, using the `nightly` image that Grafana builds from its main branch each weekday. Build the plugin, start Grafana, and open <http://localhost:3000>:

```sh
pnpm install
pnpm run build
docker compose up
```

You're signed in as an anonymous admin, and Grafana doesn't preinstall any other plugins. Keep `pnpm run dev` running to rebuild the plugin as you change it, and reload the page to see the changes. To run another Grafana version, set `GRAFANA_VERSION` to its image tag, and set `GRAFANA_IMAGE` to use another image, for example, `grafana/grafana-enterprise`.

With [mise](https://mise.jdx.dev), `mise run start` does both in one terminal: it builds the plugin, then runs the watcher and Grafana together, and Ctrl+C stops both. Run `mise trust` once to allow the repository's `mise.toml`. `mise tasks` lists the separate steps.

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

The UI is built from `src/kit`, a slice of the Grafana Assistant's design kit. Its [README](src/kit/README.md) lists the parts and the rules they follow.

## Release

The `Plugins - CD` workflow publishes the plugin to the Grafana plugin catalog. It runs by hand, from `main`, for the `dev`, `ops` or `prod` environment. Bump `version` in `package.json` first: the catalog only accepts a version higher than the last one published.

To release, bump the version, add a section for it at the top of [CHANGELOG.md](CHANGELOG.md), merge, and run the workflow for `prod`. A `prod` run publishes the build to the dev, ops and prod catalogs, then tags the commit as `v<version>` and creates a GitHub release with the plugin ZIP and that changelog section. If the dev or ops catalog already has the version, that catalog keeps its earlier build, so don't release a version that went to dev for testing.

## License

[GNU Affero General Public License v3.0](LICENSE). Most icons in `src/vendored/icons` derive from Lucide; refer to [NOTICE](NOTICE).
