import { useState, useEffect } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { UploadZone } from '../components/ui/UploadZone';
import { SectionTitle } from '../components/ui/SectionTitle';
import { useTaskManager } from '../hooks/useTaskManager';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/common/Toast';
import { COLORS } from '../constants';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Maximize2,
  Package,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Type,
  UploadCloud,
  Waves,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const ALL_FORMATS = ['PDF', 'Word', 'Excel', 'Images', 'Text', 'JPG', 'PNG', 'WebP', 'BMP', 'TIFF', 'GIF'];

const CONVERSION_MAP: Record<string, string[]> = {
  Word: ['PDF', 'Text'], Excel: ['PDF', 'Text'], PDF: ['Word', 'Excel', 'Text'],
  Text: ['PDF', 'Word', 'Excel'], Images: ['PDF', 'Word', 'Text'],
  JPG: ['PNG', 'WebP', 'BMP', 'TIFF', 'GIF', 'PDF'],
  PNG: ['JPG', 'WebP', 'BMP', 'TIFF', 'GIF', 'PDF'],
  WebP: ['JPG', 'PNG', 'BMP', 'TIFF', 'GIF', 'PDF'],
  BMP: ['JPG', 'PNG', 'WebP', 'TIFF', 'GIF', 'PDF'],
  TIFF: ['JPG', 'PNG', 'WebP', 'BMP', 'GIF', 'PDF'],
  GIF: ['JPG', 'PNG', 'WebP', 'BMP', 'TIFF', 'PDF'],
};

const FORMAT_COLORS: Record<string, string> = {
  Word: '#448AFF', Excel: '#217346', PDF: '#FF2D78', Images: '#00E676',
  Text: '#7B2FBE', JPG: '#FF6F00', PNG: '#1565C0', WebP: '#00897B',
  BMP: '#5D4037', TIFF: '#6A1B9A', GIF: '#C62828',
};

const FORMAT_ICONS: Record<string, string> = {
  Word: '📝', Excel: '📊', PDF: '📄', Images: '🖼', Text: '📃',
  JPG: '🖼', PNG: '🖼', WebP: '🖼', BMP: '🖼', TIFF: '🖼', GIF: '🎞',
};

const MODES = [
  { icon: <RefreshCw size={19} />, label: 'Convert' },
  { icon: <Package size={19} />, label: 'Compress' },
  { icon: <Sparkles size={19} />, label: 'Enhance' },
];

export function FormatConverterScreen() {
  const { task, loading, error, reset, uploadFile, isPending, isCompleted, isFailed } = useTaskManager();
  const { toasts, removeToast } = useToast();

  const [mode, setMode] = useState(0);
  const [fromFormat, setFromFormat] = useState('Word');
  const [toFormat, setToFormat] = useState('PDF');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [enhanceOptions, setEnhanceOptions] = useState({ sharpen: true, upscale: false, denoise: false });

  useEffect(() => { reset(); }, [reset]);

  const handleFileSelect = (files: FileList | File[] | null) => {
    const file = Array.from(files ?? [])[0];
    if (file) setSelectedFile(file);
  };

  const handleConvert = () => {
    if (!selectedFile) return;
    uploadFile({ file: selectedFile, fileName: selectedFile.name, endpoint: `/convert/${fromFormat.toLowerCase()}-to-${toFormat.toLowerCase()}` });
  };

  const handleCompress = () => {
    if (!selectedFile) return;
    uploadFile({ file: selectedFile, fileName: selectedFile.name, endpoint: '/compress' });
  };

  const handleEnhance = () => {
    if (!selectedFile) return;
    const { sharpen, upscale, denoise } = enhanceOptions;
    uploadFile({ file: selectedFile, fileName: selectedFile.name, endpoint: `/enhance?sharpen=${sharpen}&upscale=${upscale}&denoise=${denoise}` });
  };

  const resetState = () => {
    reset();
    setSelectedFile(null);
  };

  return (
    <AppShell
      backTo="/"
      eyebrow="Document tools"
      title="Format Converter"
      subtitle="Convert, compress, and enhance documents in one place."
      actions={<span className="chip chip-primary">3 modes</span>}
    >
      <div className="space-y-5">
        <SurfaceCard padded={false} className="grid grid-cols-3 gap-2 p-2">
          {MODES.map((m, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setMode(i); reset(); setSelectedFile(null); }}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                mode === i ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </SurfaceCard>

        {mode === 0 && (
          <>
            <SurfaceCard>
              <SectionTitle title="Conversion Type" description="Select the source and target formats." icon={<RefreshCw size={18} />} />
              <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
                <label className="ui-field-wrap">
                  <span className="ui-field-label">From</span>
                  <select
                    value={fromFormat}
                    onChange={e => { setFromFormat(e.target.value); const opts = CONVERSION_MAP[e.target.value]; if (opts && !opts.includes(toFormat)) setToFormat(opts[0]); reset(); setSelectedFile(null); }}
                    className="ui-field"
                  >
                    {ALL_FORMATS.map(f => <option key={f} value={f}>{FORMAT_ICONS[f]} {f}</option>)}
                  </select>
                </label>
                <div className="flex justify-center pb-2">
                  <ArrowRight size={24} style={{ color: FORMAT_COLORS[fromFormat] || COLORS.accentCyan }} />
                </div>
                <label className="ui-field-wrap">
                  <span className="ui-field-label">To</span>
                  <select
                    value={toFormat}
                    onChange={e => { setToFormat(e.target.value); reset(); setSelectedFile(null); }}
                    className="ui-field"
                  >
                    {(CONVERSION_MAP[fromFormat] || []).map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </label>
              </div>
            </SurfaceCard>

            <SurfaceCard padded={false} className="p-4">
              <UploadZone
                title={selectedFile?.name || `Upload ${fromFormat} file`}
                description={`Supports: ${(CONVERSION_MAP[fromFormat] || []).map(f => `.${f.toLowerCase()}`).join(', ')}`}
                buttonLabel="Choose file"
                icon={selectedFile ? <FileText size={26} /> : <UploadCloud size={26} />}
                onFiles={handleFileSelect}
              />
            </SurfaceCard>

            {selectedFile && (
              <div className="flex justify-end">
                <Button type="button" onClick={handleConvert} loading={loading} size="lg" icon={<ArrowRight size={18} />}>
                  {loading ? 'Processing...' : `Convert ${fromFormat} to ${toFormat}`}
                </Button>
              </div>
            )}
          </>
        )}

        {mode === 1 && (
          <>
            <SurfaceCard>
              <SectionTitle
                title="File Compression"
                description="Reduce your file size without format conversion. Upload a PDF or Word document."
                icon={<Package size={18} />}
              />
            </SurfaceCard>

            <SurfaceCard padded={false} className="p-4">
              <UploadZone
                accept=".pdf,.docx,.doc"
                title={selectedFile?.name || 'Upload file to compress'}
                description="Supports .pdf, .docx, .doc formats"
                buttonLabel="Choose file"
                icon={selectedFile ? <FileText size={26} /> : <UploadCloud size={26} />}
                onFiles={handleFileSelect}
              />
            </SurfaceCard>

            {selectedFile && (
              <div className="flex justify-end">
                <Button type="button" onClick={handleCompress} loading={loading} size="lg" icon={<Package size={18} />}>
                  {loading ? 'Processing...' : 'Compress Now'}
                </Button>
              </div>
            )}
          </>
        )}

        {mode === 2 && (
          <>
            <SurfaceCard>
              <SectionTitle
                title="Pixel Improvement"
                description="Enhance the visual quality of scanned or low-resolution PDFs. Sharpen text, upscale images, and remove noise."
                icon={<Sparkles size={18} />}
              />
            </SurfaceCard>

            <SurfaceCard padded={false} className="p-4">
              <UploadZone
                accept=".pdf"
                title={selectedFile?.name || 'Upload PDF to enhance'}
                description="Select a PDF to improve its visual quality"
                buttonLabel="Choose PDF"
                icon={selectedFile ? <FileText size={26} /> : <UploadCloud size={26} />}
                onFiles={handleFileSelect}
              />
            </SurfaceCard>

            <SurfaceCard>
              <SectionTitle title="Enhancement Options" description="Choose how your document should be improved." icon={<Sparkles size={18} />} />
              <div className="flex flex-wrap gap-3">
                {[
                  { key: 'sharpen', label: 'Sharpen Text', icon: <Type size={16} /> },
                  { key: 'upscale', label: 'Upscale Images', icon: <Maximize2 size={16} /> },
                  { key: 'denoise', label: 'Remove Noise', icon: <Waves size={16} /> },
                ].map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setEnhanceOptions(prev => ({ ...prev, [opt.key]: !(prev as any)[opt.key] }))}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-semibold transition ${
                      (enhanceOptions as any)[opt.key] ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-500'
                    }`}
                  >
                    <span>{(enhanceOptions as any)[opt.key] ? <Check size={15} /> : opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </SurfaceCard>

            {selectedFile && (
              <div className="flex justify-end">
                <Button type="button" onClick={handleEnhance} loading={loading} size="lg" icon={<Sparkles size={18} />}>
                  {loading ? 'Processing...' : 'Enhance Document'}
                </Button>
              </div>
            )}
          </>
        )}

        <TaskResult
          task={task}
          loading={loading}
          error={error}
          isPending={isPending}
          isCompleted={isCompleted}
          isFailed={isFailed}
          reset={resetState}
          mode={mode}
          fromFormat={fromFormat}
          toFormat={toFormat}
          selectedFile={selectedFile}
        />
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </AppShell>
  );
}

function ProcessingState({ message, progress }: { message: string; progress?: number }) {
  return (
    <SurfaceCard className="mx-auto max-w-md text-center">
      <Loader2 size={26} className="mx-auto animate-spin text-blue-600" />
      <p className="mt-3 text-sm font-medium text-slate-700">{message}</p>
      {progress !== undefined && (
        <div className="mt-4">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      )}
    </SurfaceCard>
  );
}

function OutputPreview({ fileName, outputType, accentColor, extraInfo, downloadUrl }: any) {
  const [zoomed, setZoomed] = useState(false);

  return (
    <SurfaceCard padded={false} className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 p-4">
        <div className="file-icon" style={{ color: accentColor }}>
          <FileText size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="result-panel-title">Output Preview</p>
          <p className="file-size">{outputType} · 1 page</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          icon={zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
          onClick={() => setZoomed(!zoomed)}
        >
          {zoomed ? 'Zoom Out' : 'Zoom In'}
        </Button>
      </div>
      <div className="p-4">
        <div className={`relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all ${zoomed ? 'h-[480px]' : 'h-[260px]'}`}>
          <div className="flex h-full flex-col gap-3 p-5">
            <div className="h-3.5 w-full rounded bg-slate-800" />
            <div className="h-2.5 w-2/5 rounded bg-slate-300" />
            <div className="my-1 h-px w-full bg-slate-100" />
            {[1, 0.85, 0.92, 0.78, 0.88, 0.65].map((w, i) => (
              <div key={i} className="h-2.5 rounded bg-slate-200" style={{ width: `${w * 100}%` }} />
            ))}
          </div>
          <span className="chip absolute bottom-3 right-3" style={{ color: accentColor }}>{outputType}</span>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <CheckCircle2 size={15} className="text-emerald-600" />
          <span className="flex-1 truncate">{extraInfo || fileName}</span>
          {downloadUrl && <span className="chip chip-success">Ready to download</span>}
        </div>
      </div>
    </SurfaceCard>
  );
}

function TaskResult({ task, loading, error, isPending, isCompleted, isFailed, reset, mode, fromFormat, toFormat, selectedFile }: any) {
  if (loading) return <ProcessingState message="Processing..." />;
  if (error) return (
    <div className="callout callout-warning mt-5">
      <AlertTriangle size={17} className="mt-0.5 shrink-0" />
      <span>{error}</span>
    </div>
  );
  if (isPending) return (
    <div className="mt-5">
      <ProcessingState message={`Processing... ${Math.round((task?.progress || 0) * 100)}%`} progress={task?.progress || 0} />
    </div>
  );
  if (isCompleted) {
    const outputType = mode === 0 ? toFormat : mode === 1 ? 'Compressed' : 'Enhanced';
    const accentColor = mode === 0 ? (COLORS as any)[`accent${toFormat}`] || COLORS.accentCyan : mode === 1 ? COLORS.accentOrange : COLORS.accentViolet;
    return (
      <div className="mt-5 space-y-4">
        {task?.aiSummary && (
          <SurfaceCard>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={17} className="text-violet-600" />
              <p className="result-panel-title text-violet-700">AI Document Summary</p>
            </div>
            <p className="result-panel-copy">{task.aiSummary}</p>
          </SurfaceCard>
        )}
        <OutputPreview
          fileName={selectedFile?.name || 'output'}
          outputType={outputType}
          accentColor={accentColor}
          extraInfo={mode === 0 ? `Converted from ${fromFormat}` : mode === 1 ? 'Compressed' : 'Enhanced'}
          downloadUrl={task?.downloadUrl}
        />
        <SurfaceCard className="text-center">
          <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={24} />
          </div>
          <p className="text-base font-semibold">
            {mode === 0 ? 'Conversion Complete!' : mode === 1 ? 'Compression Complete!' : 'Enhancement Complete!'}
          </p>
          {task?.downloadUrl && (
            <a href={task.downloadUrl} target="_blank" rel="noreferrer" className="ui-button ui-button-primary ui-button-lg ui-button-full mt-5">
              <Download size={18} />
              <span>Download</span>
            </a>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={reset} icon={<RotateCcw size={15} />} className="mt-3">
            {mode === 0 ? 'Convert Another' : mode === 1 ? 'Compress Another' : 'Enhance Another'}
          </Button>
        </SurfaceCard>
      </div>
    );
  }
  if (isFailed) return (
    <SurfaceCard className="mt-5 text-center">
      <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle size={22} />
      </div>
      <p className="text-sm text-slate-600">{task?.errorMessage || 'Operation failed'}</p>
      <Button type="button" variant="ghost" size="sm" onClick={reset} icon={<RotateCcw size={15} />} className="mt-3">
        Try Again
      </Button>
    </SurfaceCard>
  );
  return null;
}
