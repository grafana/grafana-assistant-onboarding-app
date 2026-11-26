import type { SVGComponent } from '../Icon/types';

export const ArrowRight: SVGComponent = ({
  title = 'Arrow Right',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M5 12h14m-7-7 7 7-7 7"></path>
  </svg>
);

ArrowRight.fill = 'none';
