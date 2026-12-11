import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import {
  fileContentsByPath,
  portfolioPaths,
  resumeDownloadHref,
  resumeFileName,
} from "@/data/content";
import { isMarkdown, prismLanguage } from "@/lib/file-type";
import { FileTypeIcon } from "./FileTypeIcon";
import { Markdown } from "./Markdown";
import { Resizer } from "./Resizer";

const Code = lazy(() => import("./Code"));

function RawSource({ fileContent }: { fileContent: string }) {
  const sourceLines = fileContent.replace(/\n$/, "").split("\n");

  return (
    <div className="scroll-area min-h-0 flex-1 overflow-auto">
      <div className="flex min-h-full">
        <ol
          aria-hidden="true"
          className="shrink-0 py-1.5 pr-3 pl-3 text-right font-mono text-[14px] leading-[19px] text-[#8b949e] select-none"
        >
          {sourceLines.map((_, lineIndex) => (
            <li key={lineIndex}>{lineIndex + 1}</li>
          ))}
        </ol>
        <pre className="min-w-0 flex-1 px-3 py-1.5 font-mono text-[14px] leading-[19px] break-words whitespace-pre-wrap text-text">
          {fileContent}
        </pre>
      </div>
    </div>
  );
}

function Pane({
  filePath,
  paneLabel,
  paneAction,
  children,
}: {
  filePath: string;
  paneLabel: string;
  paneAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={paneLabel}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-shell"
    >
      <div className="flex h-[22px] shrink-0 items-center gap-1 border-b border-line px-3 text-[12px] text-dim coarse:text-[11px]">
        <FileTypeIcon filePath={filePath} className="size-3.5" />
        <span className="truncate">{filePath}</span>
        <span aria-hidden="true" className="text-faint">
          ›
        </span>
        <span className="shrink-0 text-text">{paneLabel}</span>
        {paneAction ? <div className="ml-auto shrink-0">{paneAction}</div> : null}
      </div>
      {children}
    </section>
  );
}

function PdfView({ filePath }: { filePath: string }) {
  return (
    <Pane
      filePath={filePath}
      paneLabel="Preview"
      paneAction={
        <a
          href={resumeDownloadHref}
          download={resumeFileName}
          className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-brand transition-colors hover:border-[#4daafc] hover:text-white"
        >
          Download
        </a>
      }
    >
      <iframe
        src={resumeDownloadHref}
        title="Resume PDF"
        className="min-h-0 w-full flex-1 bg-white"
      />
    </Pane>
  );
}

export function FileView({ filePath }: { filePath: string }) {
  const fileContent =
    fileContentsByPath[filePath] ?? "This file has no content yet.";
  const prismLanguageName = prismLanguage(filePath);
  const showsMarkdownPreview = isMarkdown(filePath);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const [sourcePaneWidthPercent, setSourcePaneWidthPercent] = useState(50);

  if (filePath === portfolioPaths.resume) {
    return <PdfView filePath={filePath} />;
  }

  const sourceView = prismLanguageName ? (
    <Suspense fallback={<RawSource fileContent={fileContent} />}>
      <Code sourceCode={fileContent} prismLanguageName={prismLanguageName} />
    </Suspense>
  ) : (
    <RawSource fileContent={fileContent} />
  );

  if (!showsMarkdownPreview) {
    return (
      <div className="flex min-h-0 flex-1 flex-col bg-shell">
        <Pane filePath={filePath} paneLabel="Source">
          {sourceView}
        </Pane>
      </div>
    );
  }

  return (
    <div ref={splitContainerRef} className="flex min-h-0 flex-1 bg-shell">
      <div
        style={{ flex: `0 0 ${sourcePaneWidthPercent}%` }}
        className="flex min-h-0 min-w-0"
      >
        <Pane filePath={filePath} paneLabel="Source">
          {sourceView}
        </Pane>
      </div>
      <Resizer
        resizerLabel="Resize preview"
        resizerValue={Math.round(sourcePaneWidthPercent)}
        minimumValue={25}
        maximumValue={75}
        onResizeBy={(resizeDelta) => {
          const containerWidth =
            splitContainerRef.current?.clientWidth ?? 0;
          if (!containerWidth) {
            return;
          }
          setSourcePaneWidthPercent((currentPercent) =>
            Math.min(
              75,
              Math.max(
                25,
                currentPercent + (resizeDelta / containerWidth) * 100,
              ),
            ),
          );
        }}
      />
      <div className="flex min-h-0 min-w-0 flex-1">
        <Pane filePath={filePath} paneLabel="Preview">
          <Markdown markdownSource={fileContent} />
        </Pane>
      </div>
    </div>
  );
}
