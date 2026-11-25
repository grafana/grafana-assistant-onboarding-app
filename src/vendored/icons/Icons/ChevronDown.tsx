import type { SVGComponent } from '../Icon/types';

export const ChevronDown: SVGComponent = ({
  title = 'Chevron Down',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="m6 9 6 6 6-6"></path>
  </svg>
);

ChevronDown.fill = 'none';
