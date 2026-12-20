import { isWritingPath, writingPathOf } from "@/lib/writings-path";

const INDEX_URL = "/writings.index.json";

export interface WritingEntry {
  path: string;
  title: string;
  updatedAt: string;
}

interface WritingsIndex {
  files: WritingEntry[];
}

export interface WritingTreeNode {
  kind: "file" | "folder";
  name: string;
  path: string;
  children?: WritingTreeNode[];
}

function noStoreUrl(url: string): string {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}_=${Date.now()}`;
}

async function fetchWritingsText(
  url: string,
  signal?: AbortSignal,
): Promise<string> {
  const response = await fetch(noStoreUrl(url), {
    cache: "no-store",
    signal,
    headers: { Accept: "text/markdown, application/json" },
  });

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}.`);
  }

  if (response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("Writing not found.");
  }

  return response.text();
}

export async function loadWritingsIndex(
  signal?: AbortSignal,
): Promise<WritingsIndex> {
  const index = JSON.parse(
    await fetchWritingsText(INDEX_URL, signal),
  ) as WritingsIndex;

  if (!Array.isArray(index.files)) {
    throw new Error("Writings index is invalid.");
  }

  return index;
}

export async function loadWriting(
  filePath: string,
  signal?: AbortSignal,
): Promise<string> {
  if (!isWritingPath(filePath)) {
    throw new Error(`Not a writing path: ${filePath}`);
  }

  const encodedFilePath = filePath
    .split("/")
    .map((pathSegment) => encodeURIComponent(pathSegment))
    .join("/");

  return fetchWritingsText(`/${encodedFilePath}`, signal);
}

export function buildWritingsTree(files: WritingEntry[]): WritingTreeNode[] {
  const rootNodes: WritingTreeNode[] = [];

  for (const file of files) {
    const pathSegments = file.path.split("/");
    let treeLevel = rootNodes;
    let relativePath = "";

    for (const [segmentIndex, pathSegment] of pathSegments.entries()) {
      relativePath = relativePath
        ? `${relativePath}/${pathSegment}`
        : pathSegment;

      if (segmentIndex === pathSegments.length - 1) {
        treeLevel.push({
          kind: "file",
          name: pathSegment,
          path: writingPathOf(relativePath),
        });
        continue;
      }

      let existingFolder = treeLevel.find(
        (treeNode): treeNode is WritingTreeNode & { kind: "folder" } =>
          treeNode.kind === "folder" && treeNode.name === pathSegment,
      );

      if (!existingFolder) {
        existingFolder = {
          kind: "folder",
          name: pathSegment,
          path: writingPathOf(relativePath),
          children: [],
        };
        treeLevel.push(existingFolder);
      }

      treeLevel = existingFolder.children ?? [];
    }
  }

  return rootNodes;
}

export async function loadWritingsContent(
  signal?: AbortSignal,
): Promise<[filePath: string, fileContent: string][]> {
  const index = await loadWritingsIndex(signal);
  const writingFilePaths = index.files.map((entry) => writingPathOf(entry.path));
  const writingContents = await Promise.all(
    writingFilePaths.map((filePath) => loadWriting(filePath, signal)),
  );

  return writingFilePaths.map((filePath, fileIndex) => [
    filePath,
    writingContents[fileIndex],
  ]);
}
