import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Files,
  FileText,
  FileUser,
  Image as ImageIcon,
  Layers3,
  PenLine,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { SectionTitle } from '../components/ui/SectionTitle';

const TOOLS = [
  {
    name: 'AI Resume Builder',
    description: 'Parse, edit, score, and export a polished resume with a live preview.',
    icon: FileUser,
    route: '/resume-builder',
    gradient: 'linear-gradient(135deg, #2563EB, #4F46E5)',
    tag: 'AI powered',
  },
  {
    name: 'Merge & Split PDF',
    description: 'Combine files, reorder pages, and extract only the pages you need.',
    icon: Files,
    route: '/merge-split',
    gradient: 'linear-gradient(135deg, #EA580C, #F59E0B)',
    tag: 'PDF tools',
  },
  {
    name: 'Format Converter',
    description: 'Convert, compress, and enhance documents without leaving the browser.',
    icon: RefreshCw,
    route: '/format-converter',
    gradient: 'linear-gradient(135deg, #059669, #14B8A6)',
    tag: '12 formats',
  },
  {
    name: 'Image to PDF',
    description: 'Turn photos and scans into one clean PDF, with optional text extraction.',
    icon: ImageIcon,
    route: '/image-to-pdf',
    gradient: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
    tag: 'Scans',
  },
  {
    name: 'Digital Signature',
    description: 'Draw your signature and place it precisely on any PDF document.',
    icon: PenLine,
    route: '/digital-signature',
    gradient: 'linear-gradient(135deg, #DB2777, #F97316)',
    tag: 'Signing',
  },
];

const ACTIVITY = [
  { name: 'Product_Design_Resume.pdf', meta: 'Resume Builder · 2 hours ago', icon: FileText, tone: 'chip-primary' },
  { name: 'Q3_Report_Final.pdf', meta: 'Merge & Split · Yesterday', icon: Files, tone: 'chip-success' },
  { name: 'Passport_Scan.jpg', meta: 'Image to PDF · 3 days ago', icon: ImageIcon, tone: 'chip-warning' },
];

export function DashboardScreen() {
  const navigate = useNavigate();

  return (
    <AppShell
      eyebrow="Workspace"
      title="Overview"
      subtitle="Everything you need to prepare, convert, and sign documents — in one clean workspace."
      actions={
        <Button icon={<Sparkles size={16} />} onClick={() => navigate('/resume-builder')}>
          Build a resume
        </Button>
      }
    >
      <SurfaceCard className="dashboard-hero" padded={false}>
        <div className="dashboard-hero-main">
          <span className="chip chip-primary"><Zap size={12} /> Quick start</span>
          <h2>Turn a rough draft into a resume that gets read.</h2>
          <p>Upload a resume, let AI structure it, fine-tune every section, and export a clean PDF in minutes.</p>
          <div className="dashboard-hero-actions">
            <Button size="lg" icon={<FileUser size={18} />} onClick={() => navigate('/resume-builder')}>
              Start with AI Resume
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/format-converter')}>
              Explore tools
            </Button>
          </div>
        </div>
        <div className="dashboard-hero-art" aria-hidden="true">
          <div className="hero-sheet hero-sheet-back"><span /></div>
          <div className="hero-sheet hero-sheet-front">
            <div className="hero-sheet-avatar" />
            <div className="hero-sheet-line hero-sheet-line-lg" />
            <div className="hero-sheet-line" />
            <div className="hero-sheet-line hero-sheet-line-sm" />
            <div className="hero-sheet-block" />
          </div>
          <div className="hero-badge"><CheckCircle2 size={15} /> ATS ready</div>
        </div>
      </SurfaceCard>

      <div className="dashboard-stats">
        {[
          { label: 'Tools available', value: '05', note: 'All in one workspace', icon: Layers3 },
          { label: 'AI assistance', value: 'On', note: 'Resume parsing & ATS', icon: Sparkles },
          { label: 'Privacy', value: 'Local', note: 'Preview stays in browser', icon: ShieldCheck },
        ].map(({ label, value, note, icon: Icon }) => (
          <SurfaceCard key={label} className="stat-card">
            <div className="stat-card-top">
              <span className="stat-card-label">{label}</span>
              <span className="stat-card-icon"><Icon size={17} /></span>
            </div>
            <p className="stat-card-value">{value}</p>
            <p className="stat-card-note">{note}</p>
          </SurfaceCard>
        ))}
      </div>

      <SectionTitle
        title="All tools"
        description="Pick a tool to get started. Each one opens in its own focused workspace."
        className="dashboard-section-title"
      />
      <div className="dashboard-tool-grid">
        {TOOLS.map(({ name, description, icon: Icon, route, gradient, tag }) => (
          <button key={route} className="tool-card" onClick={() => navigate(route)}>
            <div className="tool-card-top">
              <span className="tool-card-icon" style={{ background: gradient }}><Icon size={22} /></span>
              <span className="tool-card-arrow"><ArrowRight size={18} /></span>
            </div>
            <h3>{name}</h3>
            <p>{description}</p>
            <span className={`chip tool-card-tag ${tag === 'AI powered' ? 'chip-primary' : ''}`}>{tag}</span>
          </button>
        ))}
      </div>

      <div className="dashboard-bottom-grid">
        <SurfaceCard>
          <SectionTitle title="How it works" description="Three steps from upload to finished document." icon={<Sparkles size={18} />} />
          <ol className="steps-list">
            <li><span>1</span><div><strong>Upload your file</strong><p>Drop a PDF, image, or document into the tool.</p></div></li>
            <li><span>2</span><div><strong>Review and refine</strong><p>Use AI suggestions, previews, and simple controls.</p></div></li>
            <li><span>3</span><div><strong>Export with confidence</strong><p>Download a clean, shareable result.</p></div></li>
          </ol>
        </SurfaceCard>
        <SurfaceCard>
          <SectionTitle title="Recent files" description="Your latest work stays easy to find." icon={<FileText size={18} />} />
          <div className="activity-list">
            {ACTIVITY.map(({ name, meta, icon: Icon, tone }) => (
              <div key={name} className="activity-row">
                <span className="file-icon"><Icon size={17} /></span>
                <div className="file-meta">
                  <p className="file-name">{name}</p>
                  <p className="file-size">{meta}</p>
                </div>
                <span className={`chip ${tone}`}>Ready</span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>
    </AppShell>
  );
}
