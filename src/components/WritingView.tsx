import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadWriting } from "@/data/writings";
import { Markdown } from "./Markdown";

type WritingLoadState =
  | { status: "loading" }
  | { status: "ready"; content: string }
  | { status: "error"; message: string };

export function WritingView({ filePath }: { filePath: string }) {
  const [reloadCount, setReloadCount] = useState(0);
  const [loadState, setLoadState] = useState<WritingLoadState>({
    status: "loading",
  });

  useEffect(() => {
    const abortController = new AbortController();

    loadWriting(filePath, abortController.signal)
      .then((content) => {
        if (abortController.signal.aborted) {
          return;
        }
        setLoadState({ status: "ready", content });
      })
      .catch((error: unknown) => {
        if (abortController.signal.aborted) {
          return;
        }
        setLoadState({
          status: "error",
          message: error instanceof Error ? error.message : "Unknown error.",
        });
      });

    return () => abortController.abort();
  }, [filePath, reloadCount]);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-shell">
      {loadState.status === "loading" ? (
        <p role="status" className="px-3 py-2 text-[11px] text-faint">
          Loading writing…
        </p>
      ) : loadState.status === "error" ? (
        <div className="px-3 py-2">
          <p className="text-[12px] text-dim">Couldn’t load this writing.</p>
          <p className="mt-0.5 text-[11px] text-faint">{loadState.message}</p>
          <Button
            variant="link"
            onClick={() => {
              setLoadState({ status: "loading" });
              setReloadCount((count) => count + 1);
            }}
            className="mt-1 h-auto p-0 text-[11px] text-brand"
          >
            Retry
          </Button>
        </div>
      ) : (
        <Markdown markdownSource={loadState.content} />
      )}
    </div>
  );
}
