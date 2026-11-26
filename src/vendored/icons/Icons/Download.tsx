import type { SVGComponent } from '../Icon/types';

export const Download: SVGComponent = ({
  title = 'Download',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="M12 15V3m9 12v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <path d="m7 10 5 5 5-5"></path>
  </svg>
);

Download.fill = 'none';
