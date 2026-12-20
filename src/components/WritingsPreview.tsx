import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileTypeIcon } from "./FileTypeIcon";
import type { WritingEntry } from "@/data/writings";
import { writingPathOf } from "@/lib/writings-path";

async function fetchWritingsIndex(
  signal: AbortSignal,
): Promise<WritingEntry[]> {
  const response = await fetch(`/writings.index.json?_=${Date.now()}`, {
    cache: "no-store",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}.`);
  }
  const index = (await response.json()) as { files: WritingEntry[] };
  return index.files;
}

export default function WritingsPreview({
  onOpenFile,
}: {
  onOpenFile: (filePath: string) => void;
}) {
  const [writingEntries, setWritingEntries] = useState<WritingEntry[]>([]);

  useEffect(() => {
    const abortController = new AbortController();

    fetchWritingsIndex(abortController.signal)
      .then((entries) => {
        if (!abortController.signal.aborted) {
          setWritingEntries(entries);
        }
      })
      .catch(() => undefined);

    return () => abortController.abort();
  }, []);

  if (writingEntries.length === 0) {
    return null;
  }

  const recentWritings = [...writingEntries]
    .sort(
      (firstEntry, secondEntry) =>
        new Date(secondEntry.updatedAt).getTime() -
        new Date(firstEntry.updatedAt).getTime(),
    )
    .slice(0, 4);

  return (
    <section aria-labelledby="writings-heading" className="min-w-0">
      <h2
        id="writings-heading"
        className="text-[11px] tracking-[0.08em] text-dim uppercase coarse:text-[9px]"
      >
        Writings
      </h2>
      <Card className="mt-1.5 gap-0 overflow-hidden rounded-xl border-line py-0 shadow-none">
        <ul className="scroll-area max-w-full overflow-x-auto">
          {recentWritings.map((writingEntry) => (
            <li
              key={writingEntry.path}
              className="border-b border-line last:border-b-0"
            >
              <Button
                variant="ghost"
                onClick={() => onOpenFile(writingPathOf(writingEntry.path))}
                className="h-auto min-w-full w-max justify-start gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-panel-2"
              >
                <FileTypeIcon filePath={writingEntry.path} />
                <span className="max-w-[16rem] min-w-0 truncate font-mono text-[12px] font-normal text-text coarse:text-[10px]">
                  {writingEntry.title}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
