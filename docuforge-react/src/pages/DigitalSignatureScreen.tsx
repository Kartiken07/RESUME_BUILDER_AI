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
  CloudUpload,
  FileText,
  Undo2,
  Trash2,
  Download,
  Eye,
  PenLine,
  ScanLine,
  CircleCheck,
  TriangleAlert,
  RotateCcw,
} from 'lucide-react';
import SignaturePad from 'signature_pad';

const PEN_COLORS = ['#000000', '#1565C0', '#C62828', '#2E7D32', '#6A1B9A'];

export function DigitalSignatureScreen() {
  const { task, loading, error, reset, uploadFileWithSignature, isPending, isCompleted, isFailed } = useTaskManager();
  const { toasts, addToast, removeToast } = useToast();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);

  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(3);
  const penColorRef = useRef(penColor);

  useEffect(() => {
    reset();
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) { ctx.scale(2, 2); }
      signaturePadRef.current = new SignaturePad(canvas, {
        backgroundColor: 'rgb(255, 255, 255)',
        penColor: penColorRef.current,
      });
    }
  }, [reset]);

  useEffect(() => {
    penColorRef.current = penColor;
    if (signaturePadRef.current) {
      signaturePadRef.current.penColor = penColor;
      signaturePadRef.current.minWidth = penWidth;
      signaturePadRef.current.maxWidth = penWidth;
    }
  }, [penColor, penWidth]);

  const selectPdf = (files: FileList | File[] | null) => {
    const file = files ? Array.from(files)[0] : null;
    if (file) setSelectedPdf(file);
  };

  const canSign = () => {
    return signaturePadRef.current && !signaturePadRef.current.isEmpty() && selectedPdf;
  };

  const upload = async () => {
    if (!canSign() || !selectedPdf) {
      addToast('Please draw your signature and select a PDF', 'error');
      return;
    }
    const dataUrl = signaturePadRef.current!.toDataURL('image/png');
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    uploadFileWithSignature({ pdfFile: selectedPdf, signatureBlob: blob });
  };

  const undo = () => {
    const signaturePad = signaturePadRef.current;
    if (!signaturePad || signaturePad.isEmpty()) return;
    const strokes = signaturePad.toData();
    strokes.pop();
    signaturePad.fromData(strokes, { clear: true });
  };
  const clear = () => signaturePadRef.current?.clear();

  const downloadSignature = async () => {
    if (!signaturePadRef.current) return;
    const dataUrl = signaturePadRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl; a.download = 'signature.png'; a.click();
  };

  const showPreview = () => {
    if (!signaturePadRef.current || signaturePadRef.current.isEmpty()) return;
    const dataUrl = signaturePadRef.current.toDataURL('image/png');
    const win = window.open('');
    if (win) {
      win.document.write(`<html><head><title>Signature Preview</title><style>body{display:flex;justify-content:center;align-items:center;min-height:100vh;background:#f0f0f5;margin:0;font-family:sans-serif;}img{max-width:90%;box-shadow:0 4px 20px rgba(0,0,0,0.15);border-radius:12px;}</style></head><body><img src="${dataUrl}" /></body></html>`);
    }
  };

  return (
    <AppShell
      backTo="/"
      eyebrow="Sign documents"
      title="Digital Signature"
      subtitle="Draw your signature and place it onto a PDF document."
    >
      <div className="space-y-5">
        <SurfaceCard>
          <SectionTitle
            title="Draw Your Signature"
            description="Sign with a mouse, trackpad, or touchscreen"
            icon={<PenLine size={18} />}
          />
          <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <canvas ref={canvasRef} className="w-full" style={{ height: 200, touchAction: 'none' }} />
          </div>

          <div className="mb-3 flex items-center gap-3">
            <span className="text-[13px] font-medium text-slate-500">Color</span>
            {PEN_COLORS.map(c => (
              <button
                key={c}
                onClick={() => setPenColor(c)}
                className="h-7 w-7 rounded-full transition-all"
                style={{
                  backgroundColor: c,
                  border: `${penColor === c ? 2.5 : 1}px solid ${penColor === c ? '#111827' : '#CBD5E1'}`,
                }}
                aria-label={`Pen color ${c}`}
              />
            ))}
          </div>

          <div className="mb-4 flex items-center gap-3">
            <span className="text-[13px] font-medium text-slate-500">Width</span>
            <input
              type="range"
              min="1"
              max="8"
              step="0.5"
              value={penWidth}
              onChange={e => setPenWidth(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer accent-[#2563EB]"
            />
            <span className="text-xs font-semibold text-slate-500">{Math.round(penWidth)}px</span>
          </div>

          <div className="mb-4 flex gap-3">
            <Button variant="secondary" icon={<Undo2 size={17} />} onClick={undo} className="flex-1">
              Undo
            </Button>
            <Button variant="danger" icon={<Trash2 size={17} />} onClick={clear} className="flex-1">
              Clear
            </Button>
          </div>

          <Button fullWidth icon={<Download size={17} />} onClick={downloadSignature}>
            Download eSignature
          </Button>
        </SurfaceCard>

        <SurfaceCard>
          <SectionTitle
            title="Document to Sign"
            description="Choose the PDF that needs your signature"
            icon={<FileText size={18} />}
          />
          <UploadZone
            accept=".pdf"
            title={selectedPdf ? selectedPdf.name : 'Select PDF to sign'}
            description={selectedPdf ? undefined : 'Signature will be placed at "Sign here" markers'}
            buttonLabel={selectedPdf ? 'Replace PDF' : 'Choose PDF'}
            icon={selectedPdf ? <FileText size={24} /> : <CloudUpload size={24} />}
            onFiles={selectPdf}
          />
        </SurfaceCard>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="lg"
            icon={<Eye size={17} />}
            onClick={showPreview}
            disabled={!signaturePadRef.current || signaturePadRef.current?.isEmpty()}
            className="flex-1"
          >
            Preview
          </Button>
          <div className="flex-[2]">
            <Button size="lg" fullWidth icon={loading ? undefined : <ScanLine size={17} />} onClick={upload} loading={loading}>
              {loading ? 'Processing...' : 'Seal & Sign'}
            </Button>
          </div>
        </div>

        {loading && (
          <div className="callout justify-center">
            <span className="ui-spinner" />
            <span>Scanning for signature locations...</span>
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
              <span>Placing signature... {Math.round((task?.progress || 0) * 100)}%</span>
              <span className="ui-spinner" />
            </div>
            <div className="progress-track mt-3">
              <div className="progress-fill" style={{ width: `${Math.round((task?.progress || 0) * 100)}%` }} />
            </div>
          </SurfaceCard>
        )}
        {isCompleted && (
          <SurfaceCard>
            <div className="text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                <CircleCheck size={30} />
              </div>
              <p className="text-base font-semibold text-slate-900">Document Signed &amp; Sealed</p>
              <p className="result-panel-copy mb-4">{task?.aiSummary || 'Signature placed at detected locations'}</p>
              {task?.downloadUrl && (
                <a
                  href={task.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-button ui-button-success ui-button-md ui-button-full"
                >
                  Download Signed PDF
                </a>
              )}
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={15} />}
                onClick={() => { reset(); signaturePadRef.current?.clear(); setSelectedPdf(null); }}
                className="mt-3"
              >
                Sign Another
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
              <p className="mb-3 text-sm text-slate-600">{task?.errorMessage || 'Signing failed'}</p>
              <Button variant="ghost" size="sm" icon={<RotateCcw size={15} />} onClick={reset}>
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
