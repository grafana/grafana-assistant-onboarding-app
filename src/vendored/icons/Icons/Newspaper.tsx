import type { SVGComponent } from '../Icon/types';

export const Newspaper: SVGComponent = ({
  title = 'Newspaper',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M15 18h-5m8-4h-8m-6 8h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"></path>
    <rect width="8" height="4" x="10" y="6" rx="1"></rect>
  </svg>
);

Newspaper.fill = 'none';
