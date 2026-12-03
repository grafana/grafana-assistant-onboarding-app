import { css, cx } from '@emotion/css';
import { useId } from 'react';

import { t } from '@grafana/i18n';

import { Button } from '../../kit/button/Button';
import { color, fade } from '../../kit/foundations';
import { Glyph } from '../../kit/Glyph';
import { CardArt } from '../../kit/texture/CardArt';
import { type Ink, useInk } from '../../kit/theme';
import { overArt, textRole } from '../../kit/typography';
import {
  BookOpen,
  Download,
  ExternalLink,
  Newspaper,
  Play,
  SparklesSolid,
  type SVGComponent,
} from '../../vendored/icons';
import { ASSISTANT_PLUGIN_ID } from '../AssistantOnboardingOverview/constants';
import { type InstallAvailability, useInstallAvailability } from './installAvailability';

const ASSISTANT_PLUGIN_URL = `/plugins/${ASSISTANT_PLUGIN_ID}`;
const ASSISTANT_INSTALL_GUIDE_URL = `https://grafana.com/grafana/plugins/${ASSISTANT_PLUGIN_ID}/installation/`;
const ASSISTANT_DOCS_URL = 'https://grafana.com/docs/plugins/grafana-assistant-app/latest/';
const ASSISTANT_BLOG_URL =
  'https://grafana.com/blog/2025/08/14/ai-for-grafana-onboarding-get-your-teams-started-quicker-with-grafana-assistant';
const ASSISTANT_VIDEO_URL = 'https://www.youtube.com/watch?v=UtZkFYUmjrM';

/** Seeds the card's dots, so the sidebar draws the same art each time it opens. */
const ART_SEED = 'grafana-assistant-onboarding-sidebar';

/** How far a resource row's hover fill reaches past its content on each side. */
const HOVER_BLEED = 8;

interface Resource {
  description: string;
  href: string;
  icon: SVGComponent;
  title: string;
}

/**
 * The Assistant sidebar on an instance without the Assistant plugin. The reader opened it expecting the Assistant, so
 * it leads with why it isn't here and the step that sets it up, then places to learn more.
 */
export function AssistantSidebarOnboarding() {
  const ink = useInk();
  const styles = getStyles(ink);
  const statusHeadingId = useId();
  const resourcesHeadingId = useId();
  const availability = useInstallAvailability();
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
      title: t('assistant-onboarding.sidebar.blog.title', 'Blog and use cases'),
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
    <section
      className={styles.container}
      aria-label={t('assistant-onboarding.sidebar.label', 'About Grafana Assistant')}
    >
      <header className={styles.header}>
        <span className={css({ display: 'flex', color: color(ink.brand) })}>
          <Glyph icon={SparklesSolid} size={16} color={ink.brand} stroke={0.5} />
        </span>
        <h2 className={textRole(ink, 'title')}>{t('assistant-onboarding.sidebar.title', 'Grafana Assistant')}</h2>
      </header>

      <div className={styles.body}>
        <section className={styles.card} aria-labelledby={statusHeadingId}>
          <CardArt seed={ART_SEED} />
          <div className={styles.cardContent}>
            <h3 id={statusHeadingId} className={textRole(ink, 'heading')}>
              {t('assistant-onboarding.sidebar.status.title', "Assistant isn't set up here yet")}
            </h3>
            <p className={cx(textRole(ink, 'supporting'), overArt(ink))}>
              <StatusDescription availability={availability} />
            </p>
            {availability === 'available' && (
              <div className={styles.action}>
                <Button
                  variant="primary"
                  icon={Download}
                  href={ASSISTANT_PLUGIN_URL}
                  label={t('assistant-onboarding.sidebar.install', 'Install Assistant')}
                />
              </div>
            )}
            {availability === 'unavailable' && (
              <div className={styles.action}>
                <Button
                  variant="primary"
                  icon={BookOpen}
                  href={ASSISTANT_INSTALL_GUIDE_URL}
                  isExternal
                  label={t('assistant-onboarding.sidebar.install-guide', 'Installation guide')}
                />
              </div>
            )}
          </div>
        </section>

        <section className={styles.resources} aria-labelledby={resourcesHeadingId}>
          <h3 id={resourcesHeadingId} className={styles.sectionTitle}>
            {t('assistant-onboarding.sidebar.resources-heading', 'Learn more')}
          </h3>
          <ul className={styles.resourceList}>
            {resources.map((resource) => (
              <li key={resource.href}>
                <a className={styles.resourceLink} href={resource.href} rel="noopener noreferrer" target="_blank">
                  <span className={styles.resourceTile}>
                    <Glyph icon={resource.icon} size={16} color={ink.icon} />
                  </span>
                  <span className={styles.resourceCopy}>
                    <span className={cx(textRole(ink, 'title'), styles.oneLine)}>{resource.title}</span>
                    <span className={cx(textRole(ink, 'supporting'), styles.small)}>{resource.description}</span>
                  </span>
                  <span className={styles.resourceExternal}>
                    <Glyph icon={ExternalLink} size={14} color={ink.icon} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

/**
 * What the Assistant is and who sets it up, worded for what the reader can do here: install it from the catalog, ask
 * an administrator, or install it on the server because this instance can't install from the catalog.
 */
function StatusDescription({ availability }: { availability: InstallAvailability }) {
  switch (availability) {
    case 'available':
      return t(
        'assistant-onboarding.sidebar.status.description',
        'Grafana Assistant helps you investigate issues, write queries, and build dashboards. An administrator installs it and connects it to Grafana Cloud, where you can start for free.'
      );
    case 'needsAdmin':
      return t(
        'assistant-onboarding.sidebar.status.description-no-permission',
        'Grafana Assistant helps you investigate issues, write queries, and build dashboards. Ask an administrator to install it and connect it to Grafana Cloud, where you can start for free.'
      );
    case 'unavailable':
      return t(
        'assistant-onboarding.sidebar.status.description-no-catalog',
        "Grafana Assistant helps you investigate issues, write queries, and build dashboards. This instance can't install plugins from the plugin catalog, so install it on the Grafana server, then connect it to Grafana Cloud."
      );
  }
}

const getStyles = (ink: Ink) => ({
  container: css({
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    minBlockSize: '100%',
    minWidth: 0,
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  }),
  header: css({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingInline: 16,
    borderBottom: ink.pageDivider,
  }),
  body: css({
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    gap: 24,
    minHeight: 0,
    overflowY: 'auto',
    padding: 16,
  }),
  card: css({
    position: 'relative',
    isolation: 'isolate',
    overflow: 'clip',
    borderRadius: 16,
    backgroundColor: color(ink.card),
    boxShadow: ink.cardShadow,
  }),
  cardContent: css({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    padding: 20,
    paddingBottom: 24,
  }),
  action: css({ marginTop: 16 }),
  resources: css({ display: 'flex', flexDirection: 'column', gap: 4 }),
  sectionTitle: css({
    margin: 0,
    fontSize: 13,
    lineHeight: '16px',
    fontWeight: 500,
    color: color(ink.sectionTitle),
    paddingBottom: 4,
  }),
  resourceList: css({ display: 'flex', flexDirection: 'column', margin: 0, padding: 0, listStyle: 'none' }),
  resourceLink: css({
    position: 'relative',
    isolation: 'isolate',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    paddingBlock: 8,
    textDecoration: 'none',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: `0 -${HOVER_BLEED}px`,
      zIndex: -1,
      borderRadius: 10,
      backgroundColor: ink.hover,
      opacity: 0,
      pointerEvents: 'none',
      ...fade('opacity'),
    },
    '&:hover': { textDecoration: 'none' },
    '&:hover::after': { opacity: 1 },
    '&:focus-visible': { outline: `2px solid ${color(ink.focus)}`, outlineOffset: 2, borderRadius: 4 },
  }),
  resourceTile: css({
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: color(ink.card),
    boxShadow: ink.cardShadow,
  }),
  resourceCopy: css({ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }),
  oneLine: css({ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }),
  small: css({ fontSize: 13, lineHeight: '20px' }),
  resourceExternal: css({ display: 'flex', flexShrink: 0 }),
});
