import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import type { Plugin, PreviewServer, ViteDevServer } from "vite";

const WRITINGS_DIRECTORY = "writings";
const INDEX_FILE_NAME = "writings.index.json";
const NO_STORE = "no-store, no-cache, must-revalidate";

interface ScannedWritingsFile {
  relativePath: string;
  absolutePath: string;
  updatedAt: string;
}

interface WritableWritingsFile {
  relativePath: string;
  content: Buffer;
}

interface WritingsIndexFile {
  path: string;
  title: string;
  updatedAt: string;
}

interface WritingsIndex {
  files: WritingsIndexFile[];
}

const contentTypeByExtension: Record<string, string> = {
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

async function scanWritings(
  writingsRoot: string,
  relativeDirectory = "",
): Promise<ScannedWritingsFile[]> {
  const directoryPath = path.join(writingsRoot, relativeDirectory);
  if (!existsSync(directoryPath)) {
    return [];
  }

  const directoryEntries = await readdir(directoryPath, { withFileTypes: true });
  const files: ScannedWritingsFile[] = [];

  for (const directoryEntry of directoryEntries) {
    if (directoryEntry.name.startsWith(".")) {
      continue;
    }

    const relativePath = relativeDirectory
      ? `${relativeDirectory}/${directoryEntry.name}`
      : directoryEntry.name;

    if (directoryEntry.isDirectory()) {
      files.push(...(await scanWritings(writingsRoot, relativePath)));
    } else if (directoryEntry.isFile()) {
      const absolutePath = path.join(directoryPath, directoryEntry.name);
      const fileStats = await stat(absolutePath);
      files.push({
        relativePath,
        absolutePath,
        updatedAt: fileStats.mtime.toISOString(),
      });
    }
  }

  return files.sort((firstFile, secondFile) =>
    firstFile.relativePath.localeCompare(secondFile.relativePath, "en"),
  );
}

function titleOf(markdownSource: string, relativePath: string): string {
  const headingMatch = /^#\s+(.+)$/m.exec(markdownSource);
  if (headingMatch?.[1].trim()) {
    return headingMatch[1].trim();
  }

  return path
    .basename(relativePath, path.extname(relativePath))
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

async function readWritings(writingsRoot: string): Promise<{
  files: WritableWritingsFile[];
  index: WritingsIndex;
}> {
  const files = await scanWritings(writingsRoot);
  const writableFiles: WritableWritingsFile[] = [];
  const indexFiles: WritingsIndexFile[] = [];

  for (const file of files) {
    const fileContent = await readFile(file.absolutePath);

    writableFiles.push({ relativePath: file.relativePath, content: fileContent });

    if (/\.md$/i.test(file.relativePath)) {
      const markdownSource = fileContent.toString("utf8");
      indexFiles.push({
        path: file.relativePath,
        title: titleOf(markdownSource, file.relativePath),
        updatedAt: file.updatedAt,
      });
    }
  }

  return {
    files: writableFiles,
    index: { files: indexFiles },
  };
}

function contentTypeOf(filePath: string): string {
  return (
    contentTypeByExtension[path.extname(filePath).toLowerCase()] ??
    "application/octet-stream"
  );
}

function sendResponse(
  response: import("node:http").ServerResponse,
  statusCode: number,
  contentType: string,
  body: string | Buffer | undefined,
): void {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", contentType);
  response.setHeader("Cache-Control", NO_STORE);
  response.end(body);
}

function installWritingsMiddleware(
  server: Pick<ViteDevServer, "middlewares">,
  writingsRoot: string,
): void {
  server.middlewares.use((request, response, next) => {
    void (async () => {
      const requestPath = decodeURIComponent(
        (request.url ?? "").split("?")[0],
      );

      if (requestPath === `/${INDEX_FILE_NAME}`) {
        const writings = await readWritings(writingsRoot);
        sendResponse(
          response,
          200,
          "application/json; charset=utf-8",
          JSON.stringify(writings.index),
        );
        return;
      }

      if (!requestPath.startsWith(`/${WRITINGS_DIRECTORY}/`)) {
        next();
        return;
      }

      const relativePath = requestPath.slice(`/${WRITINGS_DIRECTORY}/`.length);

      if (!path.extname(relativePath)) {
        next();
        return;
      }

      response.setHeader("Cache-Control", NO_STORE);

      if (request.method !== "GET" && request.method !== "HEAD") {
        sendResponse(response, 405, "text/plain; charset=utf-8", "Method not allowed");
        return;
      }

      const filePath = path.resolve(writingsRoot, relativePath);
      const resolvedWritingsRoot = path.resolve(writingsRoot);

      if (
        filePath !== resolvedWritingsRoot &&
        !filePath.startsWith(`${resolvedWritingsRoot}${path.sep}`)
      ) {
        sendResponse(response, 403, "text/plain; charset=utf-8", "Forbidden");
        return;
      }

      try {
        const fileContent = await readFile(filePath);
        response.statusCode = 200;
        response.setHeader("Content-Type", contentTypeOf(filePath));
        response.setHeader("Cache-Control", NO_STORE);
        response.end(request.method === "HEAD" ? undefined : fileContent);
      } catch {
        sendResponse(response, 404, "text/plain; charset=utf-8", "Not found");
      }
    })().catch(next);
  });
}

export function writingsPlugin(): Plugin {
  let writingsRoot = "";
  let outDirectory = "";
  let isBuild = false;

  return {
    name: "portfolio-writings",
    configResolved(config) {
      writingsRoot = path.resolve(config.root, WRITINGS_DIRECTORY);
      outDirectory = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === "build";
    },
    async buildStart() {
      if (!isBuild) {
        return;
      }

      const writings = await readWritings(writingsRoot);

      for (const file of writings.files) {
        this.emitFile({
          type: "asset",
          fileName: `${WRITINGS_DIRECTORY}/${file.relativePath}`,
          source: file.content,
        });
      }

      this.emitFile({
        type: "asset",
        fileName: INDEX_FILE_NAME,
        source: JSON.stringify(writings.index, null, 2),
      });
    },
    configureServer(server: ViteDevServer) {
      installWritingsMiddleware(server, writingsRoot);
    },
    configurePreviewServer(server: PreviewServer) {
      installWritingsMiddleware(
        server,
        path.join(outDirectory, WRITINGS_DIRECTORY),
      );
    },
  };
}
