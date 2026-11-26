import type { SVGComponent } from '../Icon/types';

export const Check: SVGComponent = ({
  title = 'Check',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M20 6 9 17l-5-5"></path>
  </svg>
);

Check.fill = 'none';
