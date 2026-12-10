export function StatusBar({ language }: { language: string }) {
  return (
    <footer className="flex h-[22px] shrink-0 items-center justify-between gap-2 bg-brand px-1 text-[12px] text-white coarse:text-[10px]">
      <div className="flex min-w-0 items-center">
        <span className="inline-flex h-full items-center gap-1 px-1.5">
          <span aria-hidden="true">⎇</span>
          main
        </span>
      </div>
      <div className="flex items-center">
        <span className="hidden px-1.5 sm:inline">Ln 1, Col 1</span>
        <span className="hidden px-1.5 sm:inline">Spaces: 2</span>
        <span className="px-1.5">UTF-8</span>
        <span className="hidden px-1.5 sm:inline">LF</span>
        <span className="px-1.5">{language}</span>
      </div>
    </footer>
  );
}
