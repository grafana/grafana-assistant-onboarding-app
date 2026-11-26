import type { SVGComponent } from '../Icon/types';

export const Compass: SVGComponent = ({
  title = 'Compass',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <circle cx="12" cy="12" r="10"></circle>
    <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"></path>
  </svg>
);

Compass.fill = 'none';
