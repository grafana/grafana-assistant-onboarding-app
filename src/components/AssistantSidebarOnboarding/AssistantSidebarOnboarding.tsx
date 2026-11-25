import { GlobalCSSVariables } from '../../vendored/tokens';
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  Icon,
  Newspaper,
  Play,
  Plus,
  SendHorizontal,
  SparklesSolid,
  X,
  type SVGComponent,
} from '../../vendored/icons';
import { t, Trans } from '@grafana/i18n';
import { config } from '@grafana/runtime';
import { Alert, LinkButton } from '@grafana/ui';

import { cssVariables, getStyles } from './AssistantSidebarOnboarding.styles';
// The styles name design tokens as var(--…), and this plugin runs when the Assistant plugin, which declares them, does not.
import '../../vendored/tokens/tokens.css';

const ASSISTANT_DOCS_URL = 'https://grafana.com/docs/plugins/grafana-assistant-app/latest/';
const ASSISTANT_MARKETING_URL = 'https://grafana.com/products/cloud/ai-assistant/';
const ASSISTANT_BLOG_URL =
  'https://grafana.com/blog/2025/08/14/ai-for-grafana-onboarding-get-your-teams-started-quicker-with-grafana-assistant';
const ASSISTANT_VIDEO_URL = 'https://www.youtube.com/watch?v=UtZkFYUmjrM';

interface Resource {
  description: string;
  href: string;
  icon: SVGComponent;
  title: string;
}

export function AssistantSidebarOnboarding() {
  const styles = getStyles();
  const resources: Resource[] = [
    {
      title: t('assistant-onboarding.sidebar.documentation.title', 'Documentation'),
      description: t(
        'assistant-onboarding.sidebar.documentation.description',
        'Learn how Assistant works and what it can do'
      ),
      href: ASSISTANT_DOCS_URL,
      icon: BookOpen,
    },
    {
      title: t('assistant-onboarding.sidebar.blog.title', 'Blog & use cases'),
      description: t('assistant-onboarding.sidebar.blog.description', 'Explore real-world examples and best practices'),
      href: ASSISTANT_BLOG_URL,
      icon: Newspaper,
    },
    {
      title: t('assistant-onboarding.sidebar.video.title', 'Video demo'),
      description: t(
        'assistant-onboarding.sidebar.video.description',
        'Watch queries, dashboards, and investigations in action'
      ),
      href: ASSISTANT_VIDEO_URL,
      icon: Play,
    },
  ];

  return (
    <>
      <GlobalCSSVariables variables={cssVariables} defaultColorMode={config.theme2.colors.mode} />
      <section
        className={styles.container}
        aria-label={t('assistant-onboarding.sidebar.label', 'About Grafana Assistant')}
      >
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.assistantIcon} aria-hidden="true">
              <Icon component={SparklesSolid} size="md" isAriaHidden />
            </span>
            <h2 className={styles.title}>
              <Trans i18nKey="assistant-onboarding.sidebar.title">Grafana Assistant</Trans>
            </h2>
            <span className={styles.chevron} aria-hidden="true">
              <Icon component={ChevronDown} size="sm" isAriaHidden />
            </span>
          </div>
          <div className={styles.headerActions} aria-hidden="true">
            <span className={styles.dotsIcon}>
              <span />
              <span />
              <span />
            </span>
            <span className={styles.iconButton}>
              <Icon component={Plus} size="md" isAriaHidden />
            </span>
            <span className={styles.divider} />
            <span className={styles.iconButton}>
              <Icon component={X} size="md" isAriaHidden />
            </span>
          </div>
        </header>

        <div className={styles.body}>
          <nav
            className={styles.resourceList}
            aria-label={t('assistant-onboarding.sidebar.resources-label', 'Grafana Assistant resources')}
          >
            {resources.map((resource) => (
              <a
                className={styles.resourceLink}
                href={resource.href}
                key={resource.title}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className={styles.resourceIcon} aria-hidden="true">
                  <Icon component={resource.icon} size="md" isAriaHidden />
                </span>
                <span className={styles.resourceCopy}>
                  <span className={styles.resourceTitle}>{resource.title}</span>
                  <span className={styles.resourceDescription}>{resource.description}</span>
                </span>
                <span className={styles.resourceExternalIcon} aria-hidden="true">
                  <Icon component={ExternalLink} size="sm" isAriaHidden />
                </span>
              </a>
            ))}
          </nav>

          <div className={styles.hint}>
            <div className={styles.hintTitle}>
              <Trans i18nKey="assistant-onboarding.sidebar.hint.title">Assistant is not enabled here yet.</Trans>
            </div>
            <div className={styles.hintDescription}>
              <Trans i18nKey="assistant-onboarding.sidebar.hint.description">
                Installation and connection require Grafana administrator permissions.
              </Trans>
            </div>
          </div>
        </div>

        <footer className={styles.composer}>
          <Alert
            title={t('assistant-onboarding.sidebar.footer.title', 'View-only placeholder')}
            severity="info"
            bottomSpacing={0}
            action={
              <LinkButton href="/plugins/grafana-assistant-app" variant="primary">
                <Trans i18nKey="assistant-onboarding.sidebar.footer.enable">Install Assistant</Trans>
              </LinkButton>
            }
          >
            <Trans i18nKey="assistant-onboarding.sidebar.footer.description">
              This view shows where Assistant will appear. Install Assistant to enable AI-powered help.
            </Trans>
          </Alert>
          <div className={styles.inputFrame} aria-disabled="true">
            <div className={styles.placeholder}>
              <Trans i18nKey="assistant-onboarding.sidebar.composer.placeholder">
                Ask me to do something, use @ to add context
              </Trans>
            </div>
            <div className={styles.inputControls} aria-hidden="true">
              <span className={styles.inputIcon}>
                <Icon component={Plus} size="sm" isAriaHidden />
              </span>
              <span className={styles.sendButton}>
                <Icon component={SendHorizontal} size="sm" isAriaHidden />
              </span>
            </div>
          </div>
          <div className={styles.composerFooter}>
            <span className={styles.modePill}>
              <Icon component={SparklesSolid} size="sm" isAriaHidden />
              <Trans i18nKey="assistant-onboarding.sidebar.mode">Assistant</Trans>
              <Icon component={ChevronDown} size="xs" isAriaHidden />
            </span>
            <span className={styles.footerLinks}>
              <a href={ASSISTANT_MARKETING_URL} rel="noopener noreferrer" target="_blank">
                <Trans i18nKey="assistant-onboarding.sidebar.footer.learn-more">Learn more</Trans>
              </a>
            </span>
          </div>
        </footer>
      </section>
    </>
  );
}
