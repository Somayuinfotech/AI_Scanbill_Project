import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ZoomIn, ZoomOut, RotateCw, Maximize2, Minimize2, RefreshCw, FileText } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { cn } from '../../lib/utils.js';

export interface FileViewerProps {
  fileId: string;
  fileName: string;
  fileType: string;
  contentUrl?: string;
  className?: string;
}

export const FileViewer: React.FC<FileViewerProps> = ({
  fileId,
  fileName,
  fileType,
  contentUrl,
  className,
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasMediaError, setHasMediaError] = useState(false);

  const isPdf = fileType.includes('pdf') || fileName.toLowerCase().endsWith('.pdf');

  const handleZoomIn = () => setZoom((z) => Math.min(2.5, z + 0.25));
  const handleZoomOut = () => setZoom((z) => Math.max(0.6, z - 0.25));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
  };
  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  // Exit fullscreen on Escape and lock page scroll while the overlay is open.
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  // contentUrl is a short-lived signed link from the API; on expiry/error show a fallback.
  const hasDirectMedia = !!contentUrl && !hasMediaError;

  const viewer = (
    <Card
      className={cn(
        'flex flex-col p-0 overflow-hidden bg-slate-900 border-slate-800 text-slate-100 transition-all duration-200 shadow-md',
        isFullscreen ? 'w-full h-full shadow-2xl' : 'h-[640px] lg:h-[780px]',
        !isFullscreen && className
      )}
    >
      {/* Top Viewer Controls */}
      <div className="h-12 px-4 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-teal-400 shrink-0" />
          <span className="font-semibold truncate text-slate-200 max-w-[180px] sm:max-w-xs">
            {fileName}
          </span>
          <span className="text-[10px] bg-slate-800 text-teal-400 px-1.5 py-0.5 rounded font-mono uppercase font-semibold">
            {isPdf ? 'PDF' : 'SCAN'}
          </span>
        </div>

        {/* Toolbar buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomOut}
            disabled={zoom <= 0.6}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono tabular-nums px-1 text-slate-400 min-w-[36px] text-center font-medium">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={zoom >= 2.5}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={handleRotate}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Rotate 90 degrees"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Reset view"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
            title={isFullscreen ? 'Minimize (Esc)' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Document Display Area */}
      <div className="flex-1 bg-slate-950/80 overflow-auto flex items-center justify-center p-4 relative select-none">
        {hasDirectMedia ? (
          isPdf ? (
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-150 origin-center"
              style={{ transform: `scale(${zoom})` }}
            >
              <iframe
                src={contentUrl}
                title={fileName}
                onError={() => setHasMediaError(true)}
                className="w-full h-full rounded-lg bg-white border border-slate-800 shadow-md"
              />
            </div>
          ) : (
            <div
              className="max-w-full max-h-full flex items-center justify-center transition-all duration-150"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
              }}
            >
              <img
                src={contentUrl}
                alt={fileName}
                onError={() => setHasMediaError(true)}
                className={cn(
                  'w-auto object-contain rounded-lg shadow-xl',
                  isFullscreen ? 'max-h-[calc(100vh-8rem)]' : 'max-h-[680px]'
                )}
              />
            </div>
          )
        ) : (
          <div className="flex flex-col items-center gap-2 text-center text-slate-400">
            <FileText className="w-10 h-10 text-slate-600" />
            <p className="text-sm font-semibold text-slate-300">Preview unavailable</p>
            <p className="text-xs max-w-xs">
              The original document could not be loaded. Refresh the page to request a new link.
            </p>
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div className="h-8 px-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span>Original Document</span>
        <span className="font-mono text-teal-400">{isPdf ? 'PDF' : 'Image'}</span>
      </div>
    </Card>
  );

  if (!isFullscreen) return viewer;

  // Portal to <body> so the overlay sits above the app header/sidebar instead of under them.
  return (
    <>
      <div className={cn('h-[640px] lg:h-[780px]', className)} />
      {createPortal(
        <div
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm p-2 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFullscreen(false);
          }}
        >
          {viewer}
        </div>,
        document.body
      )}
    </>
  );
};
