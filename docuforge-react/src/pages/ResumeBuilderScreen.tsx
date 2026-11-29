import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle,
  Code,
  Download,
  Eye,
  FileDown,
  FileText,
  Mail,
  Phone,
  Sparkles,
  TrendingUp,
  Upload,
  User,
  Zap,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { UploadZone } from '../components/ui/UploadZone';
import { SectionTitle } from '../components/ui/SectionTitle';
import { GlassCard } from '../components/common/GlassCard';
import { ToastContainer } from '../components/common/Toast';
import { useTaskManager } from '../hooks/useTaskManager';
import { useToast } from '../hooks/useToast';
import { COLORS } from '../constants';
import { extractPdfText, parseResume, improveField, checkAtsScore } from '../services/aiService';
import { jsPDF } from 'jspdf';

const TEMPLATES = [
  { name: 'Modern', colors: [COLORS.accentCyan, COLORS.accentViolet], swatch: '#2563EB' },
  { name: 'Classic', colors: [COLORS.accentBlue, COLORS.accentCyan], swatch: '#0F766E' },
  { name: 'Minimal', colors: [COLORS.textSecondary, COLORS.textTertiary], swatch: '#64748B' },
  { name: 'Creative', colors: [COLORS.accentPink, COLORS.accentOrange], swatch: '#DB2777' },
  { name: 'Elegant', colors: ['#D4AF37', '#1E1E2C'], swatch: '#B8860B' },
];

export function ResumeBuilderScreen() {
  const { reset } = useTaskManager();
  const { toasts, addToast, removeToast } = useToast();

  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCheckingAts, setIsCheckingAts] = useState(false);
  const [atsResult, setAtsResult] = useState<any>(null);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', title: '', summary: '',
    experience: '', education: '', projectName: '', projectDesc: '',
    techSkills: '', softSkills: '',
  });

  useEffect(() => {
    reset();
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [reset]);

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleChange = (field: string) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    updateField(field, event.target.value);
  };

  const parseResumeFile = async (file: File) => {
    setIsAutoFilling(true);
    try {
      let resumeText = '';
      if (file.name.endsWith('.pdf')) {
        resumeText = await extractPdfText(file, file.name);
      } else {
        resumeText = await file.text();
      }
      if (!resumeText.trim() || resumeText.trim().length < 10) {
        addToast('File appears empty or too short.', 'error');
        return;
      }
      const parsed = await parseResume(resumeText);
      setFormData({
        name: parsed.name || '',
        email: parsed.email || '',
        phone: parsed.phone || '',
        title: parsed.jobTitle || '',
        summary: parsed.summary || '',
        experience: parsed.experience || '',
        education: parsed.education || '',
        projectName: parsed.projectName || '',
        projectDesc: parsed.projectDesc || '',
        techSkills: parsed.techSkills || '',
        softSkills: parsed.softSkills || '',
      });
      const hasData = parsed.name || parsed.email || parsed.jobTitle;
      addToast(hasData ? 'Resume parsed and fields filled!' : 'AI could not extract data.', hasData ? 'success' : 'info');
    } catch (e: any) {
      addToast(`AI parsing failed: ${e.message}`, 'error');
    } finally {
      setIsAutoFilling(false);
    }
  };

  const handleUploadedFiles = (files: FileList | File[] | null) => {
    if (!files) return;
    const file = Array.isArray(files) ? files[0] : files[0];
    if (file) void parseResumeFile(file);
  };

  const improve = async (fieldType: string, currentValue: string) => {
    if (!currentValue.trim()) return;
    addToast(`AI improving ${fieldType}...`, 'loading', 10000);
    try {
      const improved = await improveField({ fieldType, content: currentValue, jobTitle: formData.title });
      updateField(fieldType, improved);
      addToast(`${fieldType} improved by AI!`, 'success');
    } catch (e: any) {
      addToast(`AI improvement failed: ${e.message}`, 'error');
    }
  };

  const downloadPdf = async () => {
    if (!formData.name.trim()) { addToast('Please enter your name first.', 'error'); return; }
    setIsGenerating(true);
    try {
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const template = TEMPLATES[selectedTemplate] || TEMPLATES[0];
      const [primaryR, primaryG, primaryB] = colorToRgb(template.swatch);
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      const bottomLimit = pageHeight - 18;
      const sections = buildResumeSections(formData);
      const name = normalizePdfText(formData.name.trim()) || 'Your Name';
      const title = normalizePdfText(formData.title.trim());
      const contact = normalizePdfText([formData.email.trim(), formData.phone.trim()].filter(Boolean).join('  |  '));

      const measureHeight = (scale: number) => {
        let height = 0;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24 * scale);
        height += wrapPdfText(doc, name, contentWidth).length * 9 * scale + scale;
        if (title) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(13 * scale);
          height += wrapPdfText(doc, title, contentWidth).length * 6 * scale + scale;
        }
        if (contact) {
          doc.setFontSize(10 * scale);
          height += wrapPdfText(doc, contact, contentWidth).length * 5 * scale + 2 * scale;
        }
        height += 9 * scale;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.5 * scale);
        sections.forEach(section => {
          height += 10 * scale;
          section.lines.forEach(line => {
            const indent = line.bullet ? 5 * scale : 0;
            height += wrapPdfText(doc, line.text, contentWidth - indent).length * 5 * scale + 1.5 * scale;
          });
          height += 4 * scale;
        });
        return height;
      };

      let scale = 1;
      const availableHeight = bottomLimit - 22;
      while (measureHeight(scale) > availableHeight && scale > 0.9) {
        scale = Number((scale - 0.05).toFixed(2));
      }

      let y = 22;
      const drawTopAccent = () => {
        doc.setFillColor(primaryR, primaryG, primaryB);
        doc.rect(0, 0, pageWidth, 3, 'F');
      };
      const ensureSpace = (height: number) => {
        if (y + height <= bottomLimit) return;
        doc.addPage();
        drawTopAccent();
        y = 20;
      };

      drawTopAccent();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(24 * scale);
      doc.setTextColor(17, 24, 39);
      wrapPdfText(doc, name, contentWidth).forEach(line => {
        doc.text(line, margin, y);
        y += 9 * scale;
      });
      y += scale;

      if (title) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(13 * scale);
        doc.setTextColor(primaryR, primaryG, primaryB);
        wrapPdfText(doc, title, contentWidth).forEach(line => {
          doc.text(line, margin, y);
          y += 6 * scale;
        });
        y += scale;
      }

      if (contact) {
        doc.setFontSize(10 * scale);
        doc.setTextColor(100, 116, 139);
        wrapPdfText(doc, contact, contentWidth).forEach(line => {
          doc.text(line, margin, y);
          y += 5 * scale;
        });
        y += 2 * scale;
      }

      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 9 * scale;

      const drawParagraph = (text: string, indent = 0, bullet = false) => {
        const lines = wrapPdfText(doc, text, contentWidth - indent);
        lines.forEach((line, index) => {
          ensureSpace(6 * scale);
          if (!line) { y += 2 * scale; return; }
          if (bullet && index === 0) {
            doc.setFillColor(primaryR, primaryG, primaryB);
            doc.circle(margin + indent - 3 * scale, y - scale, 0.7 * scale, 'F');
          }
          doc.text(line, margin + indent, y);
          y += 5 * scale;
        });
      };

      sections.forEach(section => {
        ensureSpace(26 * scale);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11.5 * scale);
        doc.setTextColor(primaryR, primaryG, primaryB);
        doc.text(section.title.toUpperCase(), margin, y);
        doc.setDrawColor(primaryR, primaryG, primaryB);
        doc.setLineWidth(0.8);
        doc.line(margin, y + 2 * scale, margin + 18 * scale, y + 2 * scale);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.line(margin + 18 * scale, y + 2 * scale, pageWidth - margin, y + 2 * scale);
        y += 8 * scale;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.5 * scale);
        doc.setTextColor(51, 65, 85);
        section.lines.forEach(line => {
          drawParagraph(line.text, line.bullet ? 5 * scale : 0, line.bullet);
          y += 1.5 * scale;
        });
        y += 4 * scale;
      });

      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`${name}  |  Page ${page} of ${pageCount}`, margin, pageHeight - 9);
        doc.text('Generated with Resume Builder AI', pageWidth - margin, pageHeight - 9, { align: 'right' });
      }

      doc.save(`${(formData.name || 'resume').replace(/\s+/g, '_')}_resume.pdf`);
      addToast(`PDF downloaded successfully${scale < 1 ? ' (fitted to page)' : ''}!`, 'success');
    } catch (e: any) {
      addToast(`PDF generation failed: ${e.message}`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadDocx = () => {
    if (!formData.name.trim()) { addToast('Please enter your name first.', 'error'); return; }
    const template = TEMPLATES[selectedTemplate] || TEMPLATES[0];
    const primary = template.swatch;
    const contact = [formData.email.trim(), formData.phone.trim()].filter(Boolean).join('  |  ');
    const wordSection = (title: string, value: string) => value.trim()
      ? `<div class="section"><div class="section-title">${title.toUpperCase()}</div><div class="section-body">${multilineHtml(value)}</div></div>`
      : '';
    const projects = [formData.projectName, formData.projectDesc].filter(Boolean).join('\n');
    const html = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>@page{size:A4;margin:18mm;}body{font-family:Calibri,Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#334155;}h1{font-size:24pt;color:#111827;margin:0 0 4pt;}h2{font-size:12pt;color:${primary};margin:0 0 4pt;font-weight:normal;}p.contact{font-size:9.5pt;color:#64748B;margin:0 0 10pt;}hr.rule{border:0;border-top:1px solid #E2E8F0;margin:0 0 14pt;}.section{margin:0 0 12pt;}.section-title{font-size:10.5pt;font-weight:bold;color:${primary};text-transform:uppercase;border-bottom:1px solid #E2E8F0;padding-bottom:3pt;margin-bottom:6pt;letter-spacing:1px;}.section-body{white-space:normal;}</style></head><body><h1>${escapeHtml(formData.name.trim() || 'Your Name')}</h1>${formData.title.trim() ? `<h2>${escapeHtml(formData.title.trim())}</h2>` : ''}${contact ? `<p class="contact">${escapeHtml(contact)}</p>` : ''}<hr class="rule" />${wordSection('Professional Summary', formData.summary)}${wordSection('Experience', formData.experience)}${wordSection('Projects', projects)}${wordSection('Education', formData.education)}${wordSection('Technical Skills', formData.techSkills)}${wordSection('Soft Skills', formData.softSkills)}</body></html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${(formData.name || 'resume').replace(/\s+/g, '_')}_resume.doc`;
    a.click(); URL.revokeObjectURL(url);
    addToast('DOC downloaded!', 'success');
  };

  const checkAts = async () => {
    if (!formData.name && !formData.summary) { addToast('Please fill in some fields first.', 'error'); return; }
    setIsCheckingAts(true);
    try {
      const result = await checkAtsScore({
        name: formData.name, email: formData.email, phone: formData.phone,
        jobTitle: formData.title, summary: formData.summary, experience: formData.experience,
        education: formData.education, projectName: formData.projectName,
        projectDesc: formData.projectDesc, techSkills: formData.techSkills,
        softSkills: formData.softSkills,
      });
      setAtsResult(result);
    } catch (e: any) {
      addToast(`ATS check failed: ${e.message}`, 'error');
    } finally {
      setIsCheckingAts(false);
    }
  };

  const isDesktop = windowWidth > 900;

  const AiImproveButton = ({ fieldType }: { fieldType: string }) => (
    <button
      type="button"
      onClick={() => improve(fieldType, (formData as any)[fieldType === 'projectDesc' ? 'projectDesc' : fieldType])}
      className="icon-button bg-violet-50 text-violet-600 border-violet-200 hover:bg-violet-100"
      aria-label={`Improve ${fieldType} with AI`}
    >
      <Sparkles size={15} />
    </button>
  );

  return (
    <>
      <AppShell
        wide
        backTo="/"
        eyebrow="AI workspace"
        title="Resume Builder"
        subtitle="Import an old resume, refine every section, and export a polished document."
        actions={
          <>
            <Button variant="secondary" icon={<TrendingUp size={16} />} onClick={checkAts} loading={isCheckingAts}>
              Check ATS
            </Button>
            <Button icon={<Download size={16} />} onClick={downloadPdf} loading={isGenerating}>
              Download PDF
            </Button>
          </>
        }
      >
        <SurfaceCard className="mb-5">
          <SectionTitle
            title="Choose a template"
            description="Templates change both the preview and the downloaded PDF."
            icon={<Sparkles size={18} />}
          />
          <div className="template-grid">
            {TEMPLATES.map((template, index) => (
              <button
                key={template.name}
                type="button"
                className={`template-card ${index === selectedTemplate ? 'template-card-active' : ''}`}
                onClick={() => setSelectedTemplate(index)}
                style={{ borderColor: index === selectedTemplate ? template.swatch : undefined }}
              >
                <span className="template-glyph" style={{ background: `${template.swatch}18`, color: template.swatch }}>
                  {['✦', '¶', '—', '✎', '◆'][index]}
                </span>
                <span className="template-name">{template.name}</span>
              </button>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard className="mb-5">
          <SectionTitle
            title="Import an existing resume"
            description="Upload a TXT or PDF and AI will fill in the fields for you."
            icon={<Upload size={18} />}
          />
          <UploadZone
            accept=".txt,.pdf"
            multiple={false}
            disabled={isAutoFilling}
            title={isAutoFilling ? 'AI is parsing your resume...' : 'Drop your old resume here'}
            description="Supports TXT and PDF formats"
            buttonLabel={isAutoFilling ? 'Parsing...' : 'Choose a resume'}
            icon={isAutoFilling ? <Sparkles size={26} className="animate-pulse" /> : <Upload size={26} />}
            onFiles={handleUploadedFiles}
          />
        </SurfaceCard>

        <div className={isDesktop ? 'resume-layout' : 'resume-layout resume-layout-stacked'}>
          <div className="resume-form-stack">
            <SurfaceCard>
              <SectionTitle title="Personal details" description="Start with the information recruiters see first." icon={<User size={18} />} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <Field label="Full name" placeholder="Arjun Mehta" prefix={<User size={16} />} value={formData.name} onChange={handleChange('name')} />
                <Field label="Job title" placeholder="Senior Flutter Developer" prefix={<Briefcase size={16} />} value={formData.title} onChange={handleChange('title')} />
                <Field label="Email" placeholder="arjun@email.com" prefix={<Mail size={16} />} value={formData.email} onChange={handleChange('email')} />
                <Field label="Phone" placeholder="+91 98765 43210" prefix={<Phone size={16} />} value={formData.phone} onChange={handleChange('phone')} />
              </div>
              <div className="mt-4">
                <Field
                  label="Professional summary"
                  placeholder="Brief overview of your career..."
                  multiline
                  rows={4}
                  value={formData.summary}
                  onChange={handleChange('summary')}
                  suffix={<AiImproveButton fieldType="summary" />}
                />
              </div>

              <div className="divider" />

              <SectionTitle title="Experience & education" description="Highlight the path that got you here." icon={<FileText size={18} />} />
              <div className="grid grid-cols-1 gap-4 mt-5">
                <Field
                  label="Experience"
                  placeholder="• Role @ Company (Year-Year)"
                  multiline
                  rows={5}
                  value={formData.experience}
                  onChange={handleChange('experience')}
                  suffix={<AiImproveButton fieldType="experience" />}
                />
                <Field
                  label="Education"
                  placeholder="Degree — Institution (Year)"
                  value={formData.education}
                  onChange={handleChange('education')}
                  suffix={<AiImproveButton fieldType="education" />}
                />
              </div>

              <div className="divider" />

              <SectionTitle title="Projects" description="Show the work you are proudest of." icon={<Code size={18} />} />
              <div className="grid grid-cols-1 gap-4 mt-5">
                <Field label="Project name" placeholder="DocuForge Smart Document Suite" value={formData.projectName} onChange={handleChange('projectName')} />
                <Field
                  label="Project description"
                  placeholder="Describe your responsibilities..."
                  multiline
                  rows={4}
                  value={formData.projectDesc}
                  onChange={handleChange('projectDesc')}
                  suffix={<AiImproveButton fieldType="projectDesc" />}
                />
              </div>

              <div className="divider" />

              <SectionTitle title="Skills" description="Balance your technical toolkit with soft skills." icon={<Award size={18} />} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <Field
                  label="Technical skills"
                  placeholder="Flutter, Dart, REST APIs..."
                  value={formData.techSkills}
                  onChange={handleChange('techSkills')}
                  suffix={<AiImproveButton fieldType="techSkills" />}
                />
                <Field
                  label="Soft skills"
                  placeholder="Communication, Leadership..."
                  value={formData.softSkills}
                  onChange={handleChange('softSkills')}
                  suffix={<AiImproveButton fieldType="softSkills" />}
                />
              </div>

              <div className="divider" />

              <div className="resume-actions">
                <Button variant="secondary" fullWidth icon={<TrendingUp size={16} />} onClick={checkAts} loading={isCheckingAts}>
                  Check ATS score
                </Button>
                <Button fullWidth icon={<Download size={16} />} onClick={downloadPdf} loading={isGenerating}>
                  Download as PDF
                </Button>
                <Button variant="ghost" fullWidth icon={<FileDown size={16} />} onClick={downloadDocx}>
                  Download as DOC
                </Button>
              </div>
              {atsResult && <AtsScoreCard result={atsResult} />}
            </SurfaceCard>
          </div>

          <div className="resume-preview-column">
            <div className="preview-stage">
              <p className="preview-stage-caption"><Eye size={13} /> Live preview · {TEMPLATES[selectedTemplate].name}</p>
              <ResumePreviewCard templateIndex={selectedTemplate} formData={formData} />
            </div>
          </div>
        </div>
      </AppShell>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

function normalizePdfText(value: string): string {
  return value
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\r\n\t]/g, '');
}

interface ResumeLine {
  text: string;
  bullet: boolean;
}

interface ResumeSection {
  title: string;
  lines: ResumeLine[];
}

function buildResumeSections(formData: any): ResumeSection[] {
  const toLines = (value: string): ResumeLine[] => value.split(/\r?\n/).map(raw => normalizePdfText(raw).trim()).filter(Boolean).map(text => ({
    text: text.replace(/^[-*]\s+/, ''),
    bullet: /^[-*]\s+/.test(text),
  }));
  const section = (title: string, value: string): ResumeSection | null => value.trim()
    ? { title, lines: toLines(value) }
    : null;
  return [
    section('Professional Summary', formData.summary),
    section('Work Experience', formData.experience),
    section('Projects', [formData.projectName, formData.projectDesc].filter(Boolean).join('\n')),
    section('Education', formData.education),
    section('Technical Skills', formData.techSkills),
    section('Soft Skills', formData.softSkills),
  ].filter(Boolean) as ResumeSection[];
}

function wrapPdfText(doc: any, text: string, maxWidth: number): string[] {
  const textWidth = (value: string) => doc.getStringUnitWidth(value) * doc.getFontSize() / doc.internal.scaleFactor;
  const result: string[] = [];

  text.split(/\r?\n/).forEach(paragraph => {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) { result.push(''); return; }
    let line = '';
    words.forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (textWidth(candidate) <= maxWidth) { line = candidate; return; }
      if (line) { result.push(line); line = ''; }
      if (textWidth(word) <= maxWidth) { line = word; return; }
      let chunk = '';
      word.split('').forEach(char => {
        const test = chunk + char;
        if (chunk && textWidth(test) > maxWidth) { result.push(chunk); chunk = char; }
        else chunk = test;
      });
      line = chunk;
    });
    if (line) result.push(line);
  });

  return result;
}

function colorToRgb(color: string): [number, number, number] {
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const full = hex.length === 3 ? hex.split('').map(char => char + char).join('') : hex;
    return [
      parseInt(full.slice(0, 2), 16) || 0,
      parseInt(full.slice(2, 4), 16) || 0,
      parseInt(full.slice(4, 6), 16) || 0,
    ];
  }
  const values = (color.match(/[\d.]+/g) || []).map(Number);
  return [values[0] || 0, values[1] || 0, values[2] || 0];
}

function escapeHtml(value: string): string {
  const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, char => entities[char]);
}

function multilineHtml(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br />');
}

function ResumePreviewCard({ templateIndex, formData }: { templateIndex: number; formData: any }) {
  const style = TEMPLATES[templateIndex] || TEMPLATES[0];
  const isEmpty = !formData.name && !formData.title && !formData.email && !formData.summary;

  const Section = ({ title, content }: { title: string; content: string }) => {
    if (!content.trim()) return null;
    return (
      <div className="mb-4">
        <p className="text-[10px] font-bold tracking-[1.5px] mb-1" style={{ color: `${style.colors[0]}99` }}>
          {title.toUpperCase()}
        </p>
        <div className="w-[30px] h-[1.5px] mb-2" style={{ background: `linear-gradient(90deg, ${style.colors[0]}80, transparent)` }} />
        <p className="text-xs leading-relaxed whitespace-pre-wrap break-words" style={{ color: COLORS.textSecondary }}>{content}</p>
      </div>
    );
  };

  return (
    <GlassCard borderGradient={style.colors as [string, string]} className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
      <div className="flex items-center gap-2 mb-5">
        <span style={{ color: `${style.colors[0]}B3` }}>👁</span>
        <p className="text-base font-semibold" style={{ fontFamily: "'Outfit', sans-serif", color: style.colors[0] }}>Live Preview</p>
        <div className="flex-1" />
        <span className="px-2.5 py-1 rounded-lg text-[10px] font-semibold"
          style={{ backgroundColor: `${style.colors[0]}1A`, border: `1px solid ${style.colors[0]}4D`, color: style.colors[0] }}>
          {style.name}
        </span>
      </div>

      <div className="p-5 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.15)' }}>
        {isEmpty ? (
          <div className="py-10 text-center">
            <p className="text-sm" style={{ color: COLORS.textTertiary }}>Start typing to see<br/>your resume preview</p>
          </div>
        ) : (
          <div>
            <p className="text-[22px] font-bold" style={{ fontFamily: "'Outfit', sans-serif", color: formData.name ? COLORS.textPrimary : COLORS.textTertiary }}>
              {formData.name || 'Your Name'}
            </p>
            {formData.title && <p className="text-sm mt-1 font-medium" style={{ color: `${style.colors[0]}CC` }}>{formData.title}</p>}
            <div className="flex gap-4 mt-2 flex-wrap">
              {formData.email && <span className="text-xs break-all" style={{ color: COLORS.textSecondary }}>✉ {formData.email}</span>}
              {formData.phone && <span className="text-xs break-all" style={{ color: COLORS.textSecondary }}>📱 {formData.phone}</span>}
            </div>
            <Section title="Summary" content={formData.summary} />
            <Section title="Experience" content={formData.experience} />
            {(formData.projectName || formData.projectDesc) && (
              <Section title="Projects" content={`${formData.projectName}\n${formData.projectDesc}`} />
            )}
            <Section title="Education" content={formData.education} />
            <Section title="Technical Skills" content={formData.techSkills} />
            <Section title="Soft Skills" content={formData.softSkills} />
          </div>
        )}
      </div>
    </GlassCard>
  );
}

function AtsScoreCard({ result }: { result: any }) {
  const score = result.score || 0;
  const breakdown = result.breakdown || {};
  const strengths = result.strengths || [];
  const weaknesses = result.weaknesses || [];
  const suggestions = result.suggestions || [];
  const feedback = result.overallFeedback || '';

  let scoreColor = '#E11D48';
  let scoreLabel = 'Poor';
  if (score >= 80) { scoreColor = '#059669'; scoreLabel = 'Excellent'; }
  else if (score >= 60) { scoreColor = '#2563EB'; scoreLabel = 'Good'; }
  else if (score >= 40) { scoreColor = '#D97706'; scoreLabel = 'Needs Work'; }

  return (
    <SurfaceCard className="ats-card">
      <div className="ats-score-head">
        <div className="ats-score-ring" style={{ background: `conic-gradient(${scoreColor} ${score}%, #E8EDF5 0)` }}>
          <div className="ats-score-ring-inner">
            <strong style={{ color: scoreColor }}>{score}</strong>
            <span>/100</span>
          </div>
        </div>
        <div>
          <p className="text-[12px] font-semibold text-[var(--muted)]">ATS compatibility</p>
          <p className="ats-score-label" style={{ color: scoreColor }}>{scoreLabel}</p>
          {feedback && <p className="ats-feedback">{feedback}</p>}
        </div>
      </div>

      {Object.keys(breakdown).length > 0 && (
        <div className="ats-breakdown">
          <p className="ats-subtitle">Score breakdown</p>
          {Object.entries(breakdown).map(([key, val]: [string, any]) => (
            <div key={key} className="ats-breakdown-row">
              <div className="ats-breakdown-copy">
                <span>{key[0].toUpperCase() + key.slice(1)}</span>
                <span>{Math.round(val)}/25</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${(val / 25) * 100}%`, background: scoreColor }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {strengths.length > 0 && (
        <div className="ats-section">
          <p className="ats-subtitle ats-strengths"><CheckCircle size={14} /> Strengths</p>
          {strengths.map((s: string, i: number) => <p key={i} className="ats-line">✓ {s}</p>)}
        </div>
      )}

      {weaknesses.length > 0 && (
        <div className="ats-section">
          <p className="ats-subtitle ats-weaknesses"><AlertCircle size={14} /> Weaknesses</p>
          {weaknesses.map((w: string, i: number) => <p key={i} className="ats-line">✗ {w}</p>)}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="ats-section">
          <p className="ats-subtitle ats-suggestions"><Zap size={14} /> Suggestions</p>
          {suggestions.map((s: string, i: number) => <p key={i} className="ats-line">→ {s}</p>)}
        </div>
      )}
    </SurfaceCard>
  );
}
