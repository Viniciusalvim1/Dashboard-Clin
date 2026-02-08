"use client";

import { useState } from "react";

interface BlocoComZoomProps {
  titulo: string;
  children: React.ReactNode;
  conteudoZoom: React.ReactNode;
  temFiltroLocal?: boolean;
  onLimparFiltroLocal?: () => void;
}

export function BlocoComZoom({
  titulo,
  children,
  conteudoZoom,
  temFiltroLocal = false,
  onLimparFiltroLocal,
}: BlocoComZoomProps) {
  const [zoomAberto, setZoomAberto] = useState(false);

  return (
    <>
      <div className="relative rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
        <button
          type="button"
          onClick={() => setZoomAberto(true)}
          className="absolute top-3 right-3 p-1.5 rounded-md text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title="Expandir"
          aria-label="Expandir bloco"
        >
          <ExpandIcon className="w-5 h-5" />
        </button>
        {children}
      </div>

      {zoomAberto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="zoom-titulo"
        >
          <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 p-4 border-b border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
              <h2 id="zoom-titulo" className="text-lg font-semibold">
                {titulo}
              </h2>
              <div className="flex items-center gap-2">
                {temFiltroLocal && onLimparFiltroLocal && (
                  <button
                    type="button"
                    onClick={onLimparFiltroLocal}
                    className="text-sm px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Limpar filtro local
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setZoomAberto(false)}
                  className="p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  aria-label="Fechar"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4">{conteudoZoom}</div>
          </div>
        </div>
      )}
    </>
  );
}

function ExpandIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
