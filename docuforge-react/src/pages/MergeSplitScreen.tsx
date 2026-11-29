import { useState, useEffect } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { UploadZone } from '../components/ui/UploadZone';
import { Field } from '../components/ui/Field';
import { SectionTitle } from '../components/ui/SectionTitle';
import { useTaskManager } from '../hooks/useTaskManager';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/common/Toast';
import { MERGE_ENDPOINT, SPLIT_ENDPOINT } from '../constants';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Files,
  Layers,
  Loader2,
  RotateCcw,
  Scissors,
  UploadCloud,
  X,
} from 'lucide-react';

const TABS = ['Merge', 'Split'];

export function MergeSplitScreen() {
  const { task, loading, error, reset, uploadFile, uploadFiles, isPending, isCompleted, isFailed } = useTaskManager();
  const { toasts, addToast, removeToast } = useToast();

  const [activeTab, setActiveTab] = useState(0);
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [pageRange, setPageRange] = useState('');
  const [lastUploadedTab, setLastUploadedTab] = useState(0);

  useEffect(() => { reset(); }, [reset]);

  const addMergeFiles = (files: FileList | File[] | null) => {
    if (files) setMergeFiles(prev => [...prev, ...Array.from(files)]);
  };

  const selectSplitFile = (files: FileList | File[] | null) => {
    const file = Array.from(files ?? [])[0];
    if (file) setSplitFile(file);
  };

  const uploadMerge = () => {
    if (mergeFiles.length < 2) {
      addToast('Add at least two PDF files to merge.', 'error');
      return;
    }
    setLastUploadedTab(0);
    uploadFiles({ files: mergeFiles, endpoint: MERGE_ENDPOINT });
  };

  const uploadSplit = () => {
    if (!splitFile) return;
    if (!pageRange.trim()) {
      addToast('Enter the pages you want to extract.', 'error');
      return;
    }
    setLastUploadedTab(1);
    uploadFile({
      file: splitFile,
      fileName: splitFile.name,
      endpoint: SPLIT_ENDPOINT,
      fields: { pages: pageRange.trim() },
    });
  };

  const resetState = () => {
    reset();
    setMergeFiles([]);
    setSplitFile(null);
    setPageRange('');
  };

  return (
    <AppShell
      backTo="/"
      eyebrow="PDF tools"
      title="Merge & Split PDF"
      subtitle="Combine documents or extract the pages you need."
      actions={<span className="chip chip-primary">PDF workspace</span>}
    >
      <div className="space-y-6">
        <div className="segmented">
          {TABS.map((tab, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveTab(i)}
              className={`segmented-button ${activeTab === i ? 'segmented-button-active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <SurfaceCard>
              <SectionTitle
                title="Add PDF files"
                description="Drop two or more PDFs in the order you want them combined."
                icon={<Files size={18} />}
              />
              <UploadZone
                accept=".pdf"
                multiple
                title="Add PDF files"
                description="Drag and drop PDFs here, or browse your device"
                buttonLabel="Choose PDFs"
                icon={<UploadCloud size={26} />}
                onFiles={addMergeFiles}
              />
              <div className="callout callout-neutral mt-5">
                <Layers size={16} className="mt-0.5 shrink-0" />
                <span>All pages are preserved in the order shown in the merge queue.</span>
              </div>
            </SurfaceCard>

            <SurfaceCard>
              <SectionTitle
                title="Merge queue"
                description="Drag files in your preferred order before merging."
                icon={<Layers size={18} />}
                action={<span className="chip">{mergeFiles.length} selected</span>}
              />
              {mergeFiles.length > 0 ? (
                <div className="space-y-3">
                  {mergeFiles.map((f, i) => (
                    <div key={`${f.name}-${i}`} className="file-row">
                      <div className="file-icon"><span className="text-xs font-bold">{i + 1}</span></div>
                      <div className="file-meta">
                        <p className="file-name">{f.name}</p>
                        <p className="file-size">{(f.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMergeFiles(prev => prev.filter((_, j) => j !== i))}
                        className="icon-button"
                        aria-label={`Remove ${f.name}`}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  <Button type="button" onClick={uploadMerge} loading={loading} size="lg" fullWidth icon={<Layers size={18} />}>
                    {loading ? 'Processing...' : `Merge ${mergeFiles.length} Files`}
                  </Button>
                </div>
              ) : (
                <div className="empty-state mt-4">No PDFs added yet</div>
              )}
            </SurfaceCard>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <SurfaceCard>
              <SectionTitle
                title="Choose a PDF"
                description="Select the document you want to extract pages from."
                icon={<Scissors size={18} />}
              />
              <UploadZone
                accept=".pdf"
                title="Select a PDF to split"
                description="Drag and drop a PDF here, or browse your device"
                buttonLabel="Choose PDF"
                icon={splitFile ? <FileText size={26} /> : <UploadCloud size={26} />}
                onFiles={selectSplitFile}
              />
              {splitFile && (
                <div className="file-row mt-5">
                  <div className="file-icon"><FileText size={18} /></div>
                  <div className="file-meta">
                    <p className="file-name">{splitFile.name}</p>
                    <p className="file-size">{(splitFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <span className="chip chip-primary">Ready</span>
                </div>
              )}
            </SurfaceCard>

            <SurfaceCard>
              <SectionTitle
                title="Page extraction"
                description="Enter page numbers or ranges to keep in the output PDF."
                icon={<Scissors size={18} />}
              />
              <Field
                label="Pages to keep"
                placeholder="1, 3, 5-8"
                hint="Use commas for separate pages and hyphens for ranges."
                value={pageRange}
                onChange={e => setPageRange(e.target.value)}
              />
              <div className="callout callout-neutral mt-5">
                <FileText size={16} className="mt-0.5 shrink-0" />
                <span>Example: <strong>1, 3, 5-8</strong> keeps pages 1, 3, 5, 6, 7, and 8.</span>
              </div>
              <Button
                type="button"
                onClick={uploadSplit}
                loading={loading}
                disabled={!splitFile || loading}
                size="lg"
                fullWidth
                icon={<Scissors size={18} />}
                className="mt-5"
              >
                {loading ? 'Processing...' : 'Split PDF'}
              </Button>
            </SurfaceCard>
          </div>
        )}

        <TaskResult
          task={task}
          loading={loading}
          error={error}
          isPending={isPending}
          isCompleted={isCompleted}
          isFailed={isFailed}
          reset={resetState}
          lastUploadedTab={lastUploadedTab}
          mergeFileCount={mergeFiles.length}
          splitFileName={splitFile?.name}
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

function TaskResult({ task, loading, error, isPending, isCompleted, isFailed, reset, lastUploadedTab, mergeFileCount, splitFileName }: any) {
  if (loading) return <ProcessingState message="Processing your PDF..." />;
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
  if (isCompleted) return (
    <SurfaceCard className="mt-5 text-center">
      <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={24} />
      </div>
      <p className="text-base font-semibold">Processing Complete!</p>
      <p className="mt-2 text-sm text-slate-500">
        {lastUploadedTab === 0
          ? `${mergeFileCount} PDF files merged successfully.`
          : `${splitFileName || 'Your PDF'} split successfully.`}
      </p>
      {task?.downloadUrl && (
        <a href={task.downloadUrl} target="_blank" rel="noreferrer" className="ui-button ui-button-primary ui-button-lg ui-button-full mt-5">
          <Download size={18} />
          <span>Download PDF</span>
        </a>
      )}
      <Button type="button" variant="ghost" size="sm" onClick={reset} icon={<RotateCcw size={15} />} className="mt-3">
        Process Another
      </Button>
    </SurfaceCard>
  );
  if (isFailed) return (
    <SurfaceCard className="mt-5 text-center">
      <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle size={22} />
      </div>
      <p className="text-sm text-slate-600">{task?.errorMessage || 'Processing failed'}</p>
      <Button type="button" variant="ghost" size="sm" onClick={reset} icon={<RotateCcw size={15} />} className="mt-3">
        Try Again
      </Button>
    </SurfaceCard>
  );
  return null;
}
