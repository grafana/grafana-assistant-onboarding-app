# Changelog

## 2.1.21

- The plugin is published to the catalog as active instead of pending, so it's listed in the plugin catalog. Version 2.1.20 was published as pending, which hid it from the catalog but left it available for provisioning.
- Updated `@grafana/assistant` to 0.1.36.

## 2.1.20

The first release in the ops and prod catalogs. Version 2.1.19 was only published to the dev catalog, for testing.

- Grafana renders the Assistant page and the Assistant plugin's overview from this plugin, through the `grafana/assistant-onboarding/page/v1` and `grafana/assistant-onboarding/plugin-overview/v1` extension points. They need Grafana 13.4.0 or later. The extension sidebar entry needs Grafana 13.2.0 or later.
- The Assistant page, the overview and the sidebar entry use the Grafana Assistant design kit. One setup card holds the intro and the three setup steps. Each step shows whether it's your turn, it needs an administrator, it's being checked, or it's done, and only the step you can take now has a primary action.
- The sidebar entry says the Assistant isn't set up yet and links to installing it. It no longer shows header controls and a composer that didn't work.
- The data access section says what the Assistant reads, including the results of the queries it runs, and where requests go: Anthropic's Claude models, through Anthropic, Google Vertex AI or Amazon Bedrock, with zero retention and no training. It links to the Assistant privacy documentation.
- The copy says the Assistant connects to your own Grafana instance, so it no longer reads as Grafana Cloud only on self-managed instances.
