import type { ReactNode } from 'react';

interface Props {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function SectionTitle({ title, description, icon, action, className = '' }: Props) {
  return (
    <div className={`section-title ${className}`}>
      <div className="section-title-copy">
        {icon && <span className="section-title-icon">{icon}</span>}
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
