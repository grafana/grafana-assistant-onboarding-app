import type { SVGComponent } from '../Icon/types';

export const Plus: SVGComponent = ({
  title = 'Plus',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M5 12h14m-7-7v14"></path>
  </svg>
);

Plus.fill = 'none';
