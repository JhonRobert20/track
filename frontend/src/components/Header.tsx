import type { ReactNode } from 'react';

export function Header({ crumb, title, actions }: { crumb: string; title: string; actions?: ReactNode }) {
  return (
    <header className="header">
      <div>
        <div className="crumb">{crumb}</div>
        <h1>{title}</h1>
      </div>
      {actions && <div className="header-actions">{actions}</div>}
    </header>
  );
}
