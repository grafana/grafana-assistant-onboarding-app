export type SVGComponentProps = React.SVGProps<SVGSVGElement> & {
  title?: string | null;
  className?: string;
  /** Fill color for the foreground detail in two-color solid icons. */
  foregroundColor?: string;
  /** Fill color for the background shape in two-color solid icons. */
  backgroundColor?: string;
};

export type SVGComponent = ((
  props: SVGComponentProps,
) => React.ReactElement) & {
  fill?: 'solid' | 'none';
};
