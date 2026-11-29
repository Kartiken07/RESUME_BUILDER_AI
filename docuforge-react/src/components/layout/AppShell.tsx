import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  FileUser,
  Files,
  Image as ImageIcon,
  LayoutDashboard,
  LifeBuoy,
  PenLine,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface Props {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  backTo?: string;
  wide?: boolean;
}

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Resume Builder', to: '/resume-builder', icon: FileUser },
  { label: 'Merge & Split', to: '/merge-split', icon: Files },
  { label: 'Format Converter', to: '/format-converter', icon: RefreshCw },
  { label: 'Image to PDF', to: '/image-to-pdf', icon: ImageIcon },
  { label: 'Digital Signature', to: '/digital-signature', icon: PenLine },
];

export function AppShell({ children, title, subtitle, eyebrow, actions, backTo, wide = false }: Props) {
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <button className="sidebar-brand" onClick={() => navigate('/')} aria-label="Go to dashboard">
          <span className="sidebar-brand-mark"><FileText size={20} /></span>
          <span className="sidebar-brand-copy">
            <strong>DocuForge</strong>
            <small>Document workspace</small>
          </span>
        </button>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="sidebar-nav-label">Workspace</span>
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {to === '/' && <span className="sidebar-link-dot" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="sidebar-help-icon"><Sparkles size={18} /></span>
            <strong>Workspace tip</strong>
            <p>Keep your documents organized with one clean workspace.</p>
          </div>
          <a className="sidebar-help-link" href="mailto:support@example.com">
            <LifeBuoy size={16} />
            <span>Help & support</span>
            <ChevronRight size={14} />
          </a>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            {backTo ? (
              <Button variant="ghost" size="sm" icon={<ArrowLeft size={17} />} onClick={() => navigate(backTo)}>
                Back
              </Button>
            ) : (
              <span className="topbar-brand-mobile">
                <FileText size={17} /> DocuForge
              </span>
            )}
            {title && <span className="topbar-divider" />}
            {title && <span className="topbar-current">{title}</span>}
          </div>
          <div className="topbar-right">
            <span className="topbar-status"><span className="status-dot" /> All systems ready</span>
            <span className="topbar-avatar">DK</span>
          </div>
        </header>

        <main className={`app-content ${wide ? 'app-content-wide' : ''}`}>
          {(title || subtitle || actions) && (
            <div className="page-heading">
              <div>
                {eyebrow && <span className="page-eyebrow">{eyebrow}</span>}
                {title && <h1>{title}</h1>}
                {subtitle && <p>{subtitle}</p>}
              </div>
              {actions && <div className="page-actions">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
