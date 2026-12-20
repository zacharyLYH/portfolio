import { portfolioFilePaths, portfolioPaths } from "@/data/content";
import { routePathForFile } from "@/lib/route-path";

type WorkspaceRoute =
  | { kind: "welcome" }
  | { kind: "file"; filePath: string }
  | { kind: "writing"; filePath: string };

type HistoryMode = "push" | "replace";

export function routeForFilePath(filePath: string | null): string {
  if (!filePath || filePath === portfolioPaths.readme) {
    return "/";
  }

  return encodeURI(routePathForFile(filePath));
}

export function readWorkspaceRoute(
  pathname = window.location.pathname,
): WorkspaceRoute | null {
  let decodedPathname: string;
  try {
    decodedPathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const normalizedPath =
    decodedPathname.length > 1
      ? decodedPathname.replace(/\/+$/, "")
      : decodedPathname;

  if (normalizedPath === "/") {
    return { kind: "welcome" };
  }

  const portfolioFilePath = portfolioFilePaths.find(
    (filePath) =>
      filePath !== portfolioPaths.readme &&
      routePathForFile(filePath) === normalizedPath,
  );
  if (portfolioFilePath) {
    return { kind: "file", filePath: portfolioFilePath };
  }

  if (normalizedPath.startsWith("/writings/")) {
    const relativeWritingPath = normalizedPath.slice("/writings/".length);
    if (relativeWritingPath && !/\.(md|markdown)$/i.test(relativeWritingPath)) {
      return {
        kind: "writing",
        filePath: `writings/${relativeWritingPath}.md`,
      };
    }
  }

  return null;
}

export function writeWorkspaceRoute(
  routePath: string,
  historyMode: HistoryMode = "push",
): void {
  if (window.location.pathname === routePath) {
    return;
  }

  window.history[historyMode === "push" ? "pushState" : "replaceState"](
    null,
    "",
    routePath,
  );
}
