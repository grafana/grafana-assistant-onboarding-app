import type { SVGComponent } from '../Icon/types';

export const ChartLine: SVGComponent = ({
  title = 'Chart Line',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M3 3v16a2 2 0 0 0 2 2h16"></path>
    <path d="m19 9-5 5-4-4-3 3"></path>
  </svg>
);

ChartLine.fill = 'none';
