import type { SVGComponent } from '../Icon/types';

export const X: SVGComponent = ({
  title = 'X',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M18 6 6 18M6 6l12 12"></path>
  </svg>
);

X.fill = 'none';
