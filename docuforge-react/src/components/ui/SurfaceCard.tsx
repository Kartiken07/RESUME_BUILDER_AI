import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
  subtle?: boolean;
  flat?: boolean;
}

export function SurfaceCard({ children, className = '', padded = true, subtle = false, flat = false, ...rest }: Props) {
  const classes = [
    'surface-card',
    padded ? 'surface-card-padded' : '',
    subtle ? 'surface-card-subtle' : '',
    flat ? 'surface-card-flat' : '',
    className,
  ].filter(Boolean).join(' ');

  return <div {...rest} className={classes}>{children}</div>;
}
