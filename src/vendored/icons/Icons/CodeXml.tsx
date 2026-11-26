import type { SVGComponent } from '../Icon/types';

export const CodeXml: SVGComponent = ({
  title = 'Code Xml',
  foregroundColor: _fg,
  backgroundColor: _bg,
  ...props
}) => (
  <svg viewBox="0 0 24 24" {...props}>
    {title && <title>{title}</title>}
    <path d="m18 16 4-4-4-4M6 8l-4 4 4 4m8.5-12-5 16"></path>
  </svg>
);

CodeXml.fill = 'none';
