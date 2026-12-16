'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Minimize2, X } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';

interface PdfViewerProps {
  url: string;
  onClose: () => void;
}

declare global {
  interface Window {
    pdfjsLib: {
      getDocument: (src: string) => { promise: Promise<PdfDoc> };
      GlobalWorkerOptions: { workerSrc: string };
    };
  }
}

interface PdfDoc {
  numPages: number;
  getPage: (n: number) => Promise<PdfPage>;
}

interface PdfPage {
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  render: (ctx: {
    canvasContext: CanvasRenderingContext2D;
    viewport: ReturnType<PdfPage['getViewport']>;
  }) => { promise: Promise<void> };
}

type Status = 'loading' | 'rendering' | 'ready' | 'error';

const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';

function loadPdfJs(): Promise<void> {
  if (window.pdfjsLib) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${PDFJS}/pdf.min.js`;
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS}/pdf.worker.min.js`;
      resolve();
    };
    script.onerror = () => reject(new Error('viewer'));
    document.head.appendChild(script);
  });
}

export function PdfViewer({ url, onClose }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [scale, setScale] = useState(1.2);
  const [full, setFull] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const [errMsg, setErrMsg] = useState('');
  const renderRef = useRef(0);
  const pages = doc?.numPages ?? 0;

  useEffect(() => {
    let cancelled = false;
    loadPdfJs()
      .then(() => window.pdfjsLib.getDocument(url).promise)
      .then((pdf) => {
        if (cancelled) return;
        setDoc(pdf);
        setPage(1);
        setPageInput('1');
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setStatus('error');
        setErrMsg(
          err.message === 'viewer'
            ? "The reader didn't load. Use Download to open the file on your device."
            : "This file didn't open in the reader. Use Download to open it on your device."
        );
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  useEffect(() => {
    if (!doc || !canvasRef.current) return;
    const taskId = ++renderRef.current;
    const canvas = canvasRef.current;
    doc
      .getPage(page)
      .then((pdfPage) => {
        if (taskId !== renderRef.current) return;
        setStatus('rendering');
        const viewport = pdfPage.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        return pdfPage
          .render({ canvasContext: canvas.getContext('2d')!, viewport })
          .promise.then(() => {
            if (taskId === renderRef.current) setStatus('ready');
          });
      })
      .catch(() => {
        if (taskId !== renderRef.current) return;
        setStatus('error');
        setErrMsg(`Page ${page} didn't render. Try the next page, or download the file.`);
      });
  }, [doc, page, scale]);

  // Escape leaves full screen first; a second Escape is left to the page.
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [full]);

  const goTo = (n: number) => {
    const next = Math.max(1, Math.min(pages || 1, n));
    setPage(next);
    setPageInput(String(next));
  };
  const zoom = (delta: number) =>
    setScale((s) => Math.round(Math.max(0.5, Math.min(3, s + delta)) * 10) / 10);

  const busy = status === 'loading' || status === 'rendering';

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden border border-rule bg-surface',
        full ? 'fixed inset-0 z-50' : 'h-[75vh] rounded-control'
      )}
    >
      <div
        role="toolbar"
        aria-label="Reader controls"
        className="flex shrink-0 flex-wrap items-center gap-1 border-b border-rule bg-paper px-2 py-1"
      >
        <IconButton label="Previous page" onClick={() => goTo(page - 1)} disabled={page <= 1}>
          <ChevronLeft aria-hidden className="size-5" />
        </IconButton>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goTo(Number(pageInput) || 1);
          }}
          className="flex items-center gap-1.5 text-sm"
        >
          <label htmlFor="pdf-page" className="sr-only">
            Page number
          </label>
          <input
            id="pdf-page"
            inputMode="numeric"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))}
            onBlur={() => goTo(Number(pageInput) || page)}
            disabled={!pages}
            className="h-11 w-12 rounded-control border border-field bg-surface text-center text-base tabular pointer-fine:h-9"
          />
          <span className="text-ink-2">
            of <span className="tabular">{pages || '…'}</span>
          </span>
        </form>
        <IconButton label="Next page" onClick={() => goTo(page + 1)} disabled={page >= pages}>
          <ChevronRight aria-hidden className="size-5" />
        </IconButton>

        <div className="flex-1" />

        <IconButton label="Zoom out" onClick={() => zoom(-0.2)} disabled={scale <= 0.5}>
          <ZoomOut aria-hidden className="size-5" />
        </IconButton>
        <span className="hidden w-12 text-center font-mono text-xs text-ink-2 tabular sm:inline">
          {Math.round(scale * 100)}%
        </span>
        <IconButton label="Zoom in" onClick={() => zoom(0.2)} disabled={scale >= 3}>
          <ZoomIn aria-hidden className="size-5" />
        </IconButton>
        <IconButton
          label={full ? 'Exit full screen' : 'Full screen'}
          onClick={() => setFull((f) => !f)}
        >
          {full ? (
            <Minimize2 aria-hidden className="size-5" />
          ) : (
            <Maximize2 aria-hidden className="size-5" />
          )}
        </IconButton>
        <IconButton label="Close reader" onClick={onClose}>
          <X aria-hidden className="size-5" />
        </IconButton>
      </div>

      {/* The page sits on a neutral grey in both themes so the paper edge stays visible. */}
      <div
        tabIndex={0}
        role="region"
        aria-label={`Page ${page} of ${pages || 'unknown'}`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'PageDown') goTo(page + 1);
          if (e.key === 'ArrowLeft' || e.key === 'PageUp') goTo(page - 1);
        }}
        className="relative flex flex-1 items-start justify-center overflow-auto bg-[#5b5b5b] p-4"
      >
        {status === 'error' ? (
          <p role="alert" className="mt-16 max-w-[40ch] text-center text-sm text-white">
            {errMsg}
          </p>
        ) : (
          <>
            {busy && (
              <p
                role="status"
                className="absolute left-1/2 top-6 z-10 flex -translate-x-1/2 items-center gap-2 rounded-control bg-black/70 px-3 py-2 text-xs text-white"
              >
                <Spinner />
                {status === 'loading' ? 'Opening file…' : `Loading page ${page}…`}
              </p>
            )}
            <canvas ref={canvasRef} className="block bg-white shadow-lg" />
          </>
        )}
      </div>
    </div>
  );
}
