import { existsSync } from "node:fs";
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import type { Plugin, PreviewServer } from "vite";
import { routePathForFile } from "../src/lib/route-path.ts";

const SITE_URL = (
  process.env.SITE_URL ?? "https://portfolio.bytesbylyh.dev"
).replace(/\/+$/, "");

interface SourceFile {
  filePath: string;
  absolutePath: string;
}

interface RouteSource {
  route: string;
  title: string;
  description: string;
  updatedAt: string;
  isWriting: boolean;
}

async function scanFiles(
  rootDirectory: string,
  relativeDirectory = "",
  includesFile: (fileName: string) => boolean,
): Promise<SourceFile[]> {
  const directoryPath = path.join(rootDirectory, relativeDirectory);
  if (!existsSync(directoryPath)) {
    return [];
  }

  const directoryEntries = await readdir(directoryPath, { withFileTypes: true });
  const files: SourceFile[] = [];

  for (const directoryEntry of directoryEntries) {
    if (directoryEntry.name.startsWith(".")) {
      continue;
    }

    const relativePath = relativeDirectory
      ? `${relativeDirectory}/${directoryEntry.name}`
      : directoryEntry.name;

    if (directoryEntry.isDirectory()) {
      files.push(
        ...(await scanFiles(rootDirectory, relativePath, includesFile)),
      );
    } else if (directoryEntry.isFile() && includesFile(directoryEntry.name)) {
      files.push({
        filePath: relativePath,
        absolutePath: path.join(directoryPath, directoryEntry.name),
      });
    }
  }

  return files;
}

function cleanInlineMarkdown(inlineMarkdown: string): string {
  return inlineMarkdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function titleOfMarkdown(markdownSource: string, filePath: string): string {
  const headingMatch = /^#\s+(.+)$/m.exec(markdownSource);
  if (headingMatch?.[1].trim()) {
    return cleanInlineMarkdown(headingMatch[1]);
  }

  return humanizeName(filePath);
}

function descriptionOfMarkdown(markdownSource: string): string {
  for (const line of markdownSource.split("\n")) {
    const trimmedLine = line.trim();
    if (
      !trimmedLine ||
      trimmedLine.startsWith("#") ||
      trimmedLine.startsWith("```") ||
      trimmedLine.startsWith("-") ||
      trimmedLine.startsWith("*") ||
      trimmedLine.startsWith(">") ||
      /^\d+\.\s/.test(trimmedLine)
    ) {
      continue;
    }

    return cleanInlineMarkdown(trimmedLine).slice(0, 160);
  }

  return "";
}

function humanizeName(filePath: string): string {
  return path
    .basename(filePath, path.extname(filePath))
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function escapeHtml(value: string): string {
  return value.replace(
    /[<>&'"]/g,
    (character) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&#39;",
        '"': "&quot;",
      })[character] ?? character,
  );
}

async function readRouteSource(
  file: SourceFile,
  isWriting: boolean,
  route: string,
): Promise<RouteSource> {
  const fileStats = await stat(file.absolutePath);
  const updatedAt = fileStats.mtime.toISOString();
  const isMarkdown = /\.md$/i.test(file.filePath);

  if (!isMarkdown) {
    const title = humanizeName(file.filePath);
    return {
      route,
      title,
      description: `${title} from Zachary Lee's portfolio.`,
      updatedAt,
      isWriting,
    };
  }

  const markdownSource = await readFile(file.absolutePath, "utf8");
  return {
    route,
    title: titleOfMarkdown(markdownSource, file.filePath),
    description:
      descriptionOfMarkdown(markdownSource) ||
      (isWriting ? "A writing by Zachary Lee." : "Zachary Lee's portfolio."),
    updatedAt,
    isWriting,
  };
}

async function collectRouteSources(
  rootDirectory: string,
): Promise<RouteSource[]> {
  const contentFiles = await scanFiles(
    path.join(rootDirectory, "src", "content"),
    "",
    (fileName) => /\.(md|json|ts|py)$/i.test(fileName),
  );
  const writingFiles = await scanFiles(
    path.join(rootDirectory, "writings"),
    "",
    (fileName) => /\.md$/i.test(fileName),
  );
  const resumeFile = path.join(rootDirectory, "public", "resume.pdf");

  const routeSources: RouteSource[] = [];

  for (const file of contentFiles) {
    const route =
      file.filePath === "README.md" ? "/" : routePathForFile(file.filePath);
    routeSources.push(await readRouteSource(file, false, route));
  }

  for (const file of writingFiles) {
    routeSources.push(
      await readRouteSource(
        file,
        true,
        routePathForFile(`writings/${file.filePath}`),
      ),
    );
  }

  if (existsSync(resumeFile)) {
    routeSources.push({
      route: routePathForFile("resume.pdf"),
      title: "Resume",
      description: "Zachary Lee's resume.",
      updatedAt: (await stat(resumeFile)).mtime.toISOString(),
      isWriting: false,
    });
  }

  return routeSources.sort((firstSource, secondSource) =>
    firstSource.route === "/"
      ? -1
      : secondSource.route === "/"
        ? 1
        : firstSource.route.localeCompare(secondSource.route),
  );
}

function createSitemap(routeSources: RouteSource[]): string {
  const urlEntries = routeSources
    .map(
      (routeSource) =>
        `  <url>\n    <loc>${escapeHtml(`${SITE_URL}${encodeURI(routeSource.route)}`)}</loc>\n    <lastmod>${routeSource.updatedAt.slice(0, 10)}</lastmod>\n  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
}

function withPageMetadata(indexHtml: string, routeSource: RouteSource): string {
  const pageTitle = escapeHtml(`${routeSource.title} · Zachary Lee`);
  const description = escapeHtml(routeSource.description);
  const pageUrl = escapeHtml(`${SITE_URL}${encodeURI(routeSource.route)}`);
  const articleMetadata = routeSource.isWriting
    ? `  <meta property="article:modified_time" content="${escapeHtml(routeSource.updatedAt)}" />\n`
    : "";

  return indexHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${pageTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta property="og:title" content="${pageTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta property="og:url" content="${pageUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta property="og:type" content="${routeSource.isWriting ? "article" : "website"}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta name="twitter:title" content="${pageTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/?>/,
      `<meta name="twitter:description" content="${description}" />`,
    )
    .replace(
      /<\/head>/,
      `  <link rel="canonical" href="${pageUrl}" />\n${articleMetadata}</head>`,
    );
}

async function writeRouteShells(
  outDirectory: string,
  routeSources: RouteSource[],
): Promise<void> {
  const indexHtml = await readFile(
    path.join(outDirectory, "index.html"),
    "utf8",
  );

  for (const routeSource of routeSources) {
    if (routeSource.route === "/") {
      continue;
    }

    const shellPath = path.join(
      outDirectory,
      routeSource.route.replace(/^\/+/, ""),
      "index.html",
    );
    await mkdir(path.dirname(shellPath), { recursive: true });
    await writeFile(shellPath, withPageMetadata(indexHtml, routeSource));
  }
}

export function siteFilesPlugin(): Plugin {
  let rootDirectory = "";
  let outDirectory = "";
  let isBuild = false;
  let routeSources: RouteSource[] = [];

  return {
    name: "portfolio-site-files",
    configResolved(config) {
      rootDirectory = config.root;
      outDirectory = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === "build";
    },
    async buildStart() {
      if (!isBuild) {
        return;
      }

      routeSources = await collectRouteSources(rootDirectory);
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: createSitemap(routeSources),
      });
    },
    async closeBundle() {
      if (!isBuild) {
        return;
      }

      await writeRouteShells(outDirectory, routeSources);
      await copyFile(
        path.join(outDirectory, "index.html"),
        path.join(outDirectory, "404.html"),
      );
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use((request, response, next) => {
        void (async () => {
          const pathname = decodeURIComponent(
            (request.url ?? "").split("?")[0],
          );

          if (pathname === "/" || /\.[^/]+$/.test(pathname)) {
            next();
            return;
          }

          const shellPath = path.join(
            outDirectory,
            pathname.replace(/^\/+|\/+$/g, ""),
            "index.html",
          );

          if (!existsSync(shellPath)) {
            next();
            return;
          }

          response.statusCode = 200;
          response.setHeader("Content-Type", "text/html; charset=utf-8");
          response.end(await readFile(shellPath));
        })().catch(next);
      });
    },
  };
}
