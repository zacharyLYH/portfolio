import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { files } from "@/data/content";
import { FileTypeIcon } from "./FileTypeIcon";
import { Markdown } from "./Markdown";
import { Resizer } from "./Resizer";

const Code = lazy(() => import("./Code"));

const languages: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  json: "json",
  py: "python",
  md: "markdown",
};

function Raw({ content }: { content: string }) {
  const lines = content.replace(/\n$/, "").split("\n");

  return (
    <div className="scroll-area min-h-0 flex-1 overflow-auto">
      <div className="flex min-h-full">
        <ol
          aria-hidden="true"
          className="shrink-0 py-1.5 pr-3 pl-3 text-right font-mono text-[14px] leading-[19px] text-[#8b949e] select-none"
        >
          {lines.map((_, index) => (
            <li key={index}>{index + 1}</li>
          ))}
        </ol>
        <pre className="min-w-0 flex-1 px-3 py-1.5 font-mono text-[14px] leading-[19px] break-words whitespace-pre-wrap text-text">
          {content}
        </pre>
      </div>
    </div>
  );
}

function Pane({
  path,
  label,
  children,
}: {
  path: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
      <div className="flex h-[22px] shrink-0 items-center gap-1 border-b border-line px-3 text-[12px] text-dim coarse:text-[11px]">
        <FileTypeIcon path={path} className="size-3.5" />
        <span className="truncate">{path}</span>
        <span aria-hidden="true" className="text-faint">
          ›
        </span>
        <span className="shrink-0 text-text">{label}</span>
      </div>
      {children}
    </section>
  );
}

function PdfView({ path }: { path: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-shell">
      <div className="flex h-[22px] shrink-0 items-center gap-1 border-b border-line px-3 text-[12px] text-dim coarse:text-[11px]">
        <FileTypeIcon path={path} className="size-3.5" />
        <span className="truncate">{path}</span>
        <span aria-hidden="true" className="text-faint">
          ›
        </span>
        <span className="shrink-0 text-text">Preview</span>
        <a
          href={`/${path}`}
          download={path === "resume.pdf" ? "Zachary-Lee-Resume.pdf" : path}
          className="ml-auto rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-brand transition-colors hover:border-[#4daafc] hover:text-white"
        >
          Download
        </a>
      </div>
      <iframe
        src={`/${path}`}
        title="Resume PDF"
        className="min-h-0 w-full flex-1 bg-white"
      />
    </div>
  );
}

export function FileView({ path }: { path: string }) {
  const content = files[path] ?? "This file has no content yet.";
  const extension = path.split(".").pop() ?? "";
  const language = languages[extension];
  const markdown = extension === "md";
  const containerRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(50);

  if (path === "resume.pdf") {
    return <PdfView path={path} />;
  }

  const source = language ? (
    <Suspense fallback={<Raw content={content} />}>
      <Code code={content} language={language} />
    </Suspense>
  ) : (
    <Raw content={content} />
  );

  if (!markdown) {
    return (
      <div className="flex min-h-0 flex-1 flex-col bg-shell">
        <Pane path={path} label="Source">
          {source}
        </Pane>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1 bg-shell">
      <div style={{ flex: `0 0 ${ratio}%` }} className="flex min-h-0 min-w-0">
        <Pane path={path} label="Source">
          {source}
        </Pane>
      </div>
      <Resizer
        label="Resize preview"
        value={Math.round(ratio)}
        min={25}
        max={75}
        onResize={(delta) => {
          const width = containerRef.current?.clientWidth ?? 0;
          if (!width) {
            return;
          }
          setRatio((current) =>
            Math.min(75, Math.max(25, current + (delta / width) * 100)),
          );
        }}
      />
      <div className="flex min-h-0 min-w-0 flex-1">
        <Pane path={path} label="Preview">
          <Markdown source={content} />
        </Pane>
      </div>
    </div>
  );
}
