import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, ReactNode } from 'react';
import { UploadCloud } from 'lucide-react';
import { Button } from './Button';

interface Props {
  onFiles: (files: FileList | File[] | null) => void;
  accept?: string;
  multiple?: boolean;
  title?: string;
  description?: string;
  buttonLabel?: string;
  icon?: ReactNode;
  disabled?: boolean;
  compact?: boolean;
}

export function UploadZone({
  onFiles,
  accept,
  multiple = false,
  title = 'Drop your files here',
  description = 'or browse from your computer',
  buttonLabel = 'Choose files',
  icon,
  disabled = false,
  compact = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    onFiles(event.target.files);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    onFiles(event.dataTransfer.files);
  };

  return (
    <div
      className={`upload-zone ${dragging ? 'upload-zone-active' : ''} ${compact ? 'upload-zone-compact' : ''}`}
      onDragOver={(event) => { event.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => { if (!disabled) inputRef.current?.click(); }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(event) => {
        if (!disabled && (event.key === 'Enter' || event.key === ' ')) inputRef.current?.click();
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInput}
        className="hidden"
        disabled={disabled}
      />
      <div className="upload-zone-icon">{icon ?? <UploadCloud size={compact ? 22 : 28} />}</div>
      <div className="upload-zone-copy">
        <p className="upload-zone-title">{title}</p>
        <p className="upload-zone-description">{description}</p>
      </div>
      <Button type="button" variant="secondary" size="sm" onClick={(event) => { event.stopPropagation(); inputRef.current?.click(); }} disabled={disabled}>
        {buttonLabel}
      </Button>
    </div>
  );
}
