import { useState, useEffect, useRef } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { UploadZone } from '../components/ui/UploadZone';
import { SectionTitle } from '../components/ui/SectionTitle';
import { useTaskManager } from '../hooks/useTaskManager';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/common/Toast';
import {
  Image as ImageIcon,
  FileText,
  FileImage,
  FileArchive,
  CloudUpload,
  Plus,
  X,
  ScanText,
  Sparkles,
  CircleCheck,
  TriangleAlert,
  RotateCcw,
} from 'lucide-react';

const PLACEHOLDER_COLORS = ['#2563EB', '#7C3AED', '#DB2777', '#059669', '#EA580C', '#0284C7'];

export function ImageToPdfScreen() {
  const { task, loading, error, reset, uploadFile, uploadFiles, isPending, isCompleted, isFailed } = useTaskManager();
  const { toasts, removeToast } = useToast();
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState(0);
  const [images, setImages] = useState<File[]>([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [ocrEnabled, setOcrEnabled] = useState(false);

  useEffect(() => { reset(); }, [reset]);

  const addImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) setImages(prev => [...prev, ...Array.from(files)]);
  };

  const selectPdf = (files: FileList | File[] | null) => {
    const file = files ? Array.from(files)[0] : null;
    if (file) setPdfFile(file);
  };

  const uploadImageToPdf = () => {
    if (images.length === 0) return;
    uploadFiles({ files: images, endpoint: `/api/v1/convert/image-to-pdf${ocrEnabled ? '?ocr=true' : ''}` });
  };

  const uploadPdfToImage = () => {
    if (!pdfFile) return;
    uploadFile({ file: pdfFile, fileName: pdfFile.name, endpoint: '/api/v1/convert/pdf-to-image' });
  };

  const resetState = () => {
    reset();
    setImages([]);
    setPdfFile(null);
  };

  return (
    <AppShell
      backTo="/"
      eyebrow="Conversion tools"
      title="Image & PDF Converter"
      subtitle="Combine images into a single PDF or extract pages from an existing PDF."
    >
      <div className="space-y-5">
        <div className="segmented w-fit">
          {[
            { icon: <ImageIcon size={16} />, label: 'Image to PDF' },
            { icon: <FileText size={16} />, label: 'PDF to Image' },
          ].map((m, i) => (
            <button
              key={i}
              onClick={() => { setMode(i); reset(); }}
              className={`segmented-button flex items-center gap-2 ${mode === i ? 'segmented-button-active' : ''}`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {mode === 0 ? (
          <>
            <SurfaceCard>
              <div className="flex items-center gap-3.5">
                <span className="section-title-icon"><ScanText size={18} /></span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">AI Text Recognition (OCR)</p>
                  <p className="mt-0.5 text-xs text-slate-500">Make text selectable in the final PDF</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOcrEnabled(!ocrEnabled)}
                  role="switch"
                  aria-checked={ocrEnabled}
                  aria-label="Toggle OCR"
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${ocrEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${ocrEnabled ? 'left-6' : 'left-1'}`} />
                </button>
              </div>
            </SurfaceCard>

            <SurfaceCard>
              <SectionTitle
                title="Gallery"
                description="Images are merged in the order added"
                icon={<ImageIcon size={18} />}
                action={
                  <Button variant="secondary" size="sm" icon={<Plus size={16} />} onClick={() => imageInputRef.current?.click()}>
                    Add Photo
                  </Button>
                }
              />
              <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={addImages} />
              {images.length === 0 ? (
                <div className="empty-state">
                  <ImageIcon size={30} className="mx-auto mb-3 text-slate-400" />
                  <p className="font-medium text-slate-900">No images added yet</p>
                  <p className="mt-1 text-xs">Tap "Add Photo" to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {images.map((img, i) => {
                    const color = PLACEHOLDER_COLORS[i % PLACEHOLDER_COLORS.length];
                    return (
                      <div key={i} className="relative rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                        <div
                          className="flex h-24 items-center justify-center rounded-lg"
                          style={{ background: `linear-gradient(135deg, ${color}1F, ${color}0D)` }}
                        >
                          <ImageIcon size={26} style={{ color }} />
                        </div>
                        <button
                          type="button"
                          onClick={() => setImages(prev => prev.filter((_, j) => j !== i))}
                          className="icon-button absolute right-2 top-2 h-6 w-6"
                          aria-label="Remove image"
                        >
                          <X size={14} />
                        </button>
                        <p className="mt-1.5 truncate px-1 text-[11px] font-medium text-slate-900">{img.name}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </SurfaceCard>

            {images.length > 0 && (
              <div className="flex justify-center">
                <Button size="lg" icon={loading ? undefined : <FileArchive size={18} />} onClick={uploadImageToPdf} loading={loading}>
                  {loading ? 'Processing...' : `Convert ${images.length} Images to PDF`}
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
            <SurfaceCard>
              <SectionTitle
                title="PDF to Image"
                description="Extract every page of your PDF as an image"
                icon={<FileText size={18} />}
              />
              <UploadZone
                accept=".pdf"
                title={pdfFile ? pdfFile.name : 'Upload PDF file'}
                description="Supports .pdf format"
                buttonLabel={pdfFile ? 'Replace PDF' : 'Choose PDF'}
                icon={pdfFile ? <FileText size={24} /> : <CloudUpload size={24} />}
                onFiles={selectPdf}
              />
            </SurfaceCard>

            {pdfFile && (
              <div className="callout callout-neutral">
                <Sparkles size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">{pdfFile.name}</p>
                  <p className="mt-0.5">Best format will be auto-detected</p>
                </div>
              </div>
            )}

            {pdfFile && (
              <div className="flex justify-center">
                <Button size="lg" icon={loading ? undefined : <FileImage size={18} />} onClick={uploadPdfToImage} loading={loading}>
                  {loading ? 'Processing...' : 'Convert to Images'}
                </Button>
              </div>
            )}
          </>
        )}

        {loading && (
          <div className="callout justify-center">
            <span className="ui-spinner" />
            <span>Converting...</span>
          </div>
        )}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-600">
            <TriangleAlert size={17} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {isPending && (
          <SurfaceCard>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Processing... {Math.round((task?.progress || 0) * 100)}%</span>
              <span className="ui-spinner" />
            </div>
            <div className="progress-track mt-3">
              <div className="progress-fill" style={{ width: `${Math.round((task?.progress || 0) * 100)}%` }} />
            </div>
          </SurfaceCard>
        )}
        {isCompleted && (
          <SurfaceCard>
            <div className="result-panel text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                <CircleCheck size={26} />
              </div>
              <p className="result-panel-title justify-center text-base">
                {mode === 0 ? (ocrEnabled ? 'PDF Created with OCR!' : 'PDF Created!') : 'Images Created!'}
              </p>
              {task?.downloadUrl && (
                <a
                  href={task.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-button ui-button-primary ui-button-md ui-button-full mt-5"
                >
                  {mode === 0 ? 'Download PDF' : 'Download ZIP'}
                </a>
              )}
              <Button variant="ghost" size="sm" icon={<RotateCcw size={15} />} onClick={resetState} className="mt-3">
                Convert More
              </Button>
            </div>
          </SurfaceCard>
        )}
        {isFailed && (
          <SurfaceCard>
            <div className="text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-600">
                <TriangleAlert size={24} />
              </div>
              <p className="text-sm text-slate-600">{task?.errorMessage || 'Conversion failed'}</p>
              <Button variant="ghost" size="sm" icon={<RotateCcw size={15} />} onClick={reset} className="mt-3">
                Try Again
              </Button>
            </div>
          </SurfaceCard>
        )}
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </AppShell>
  );
}
