type FileTypeMetadata = {
  prismLanguageName?: string;
  displayLanguageName: string;
};

const fileTypeMetadataByExtension: Record<string, FileTypeMetadata> = {
  ts: { prismLanguageName: "typescript", displayLanguageName: "TypeScript" },
  tsx: { prismLanguageName: "typescript", displayLanguageName: "TypeScript" },
  json: { prismLanguageName: "json", displayLanguageName: "JSON" },
  py: { prismLanguageName: "python", displayLanguageName: "Python" },
  md: { prismLanguageName: "markdown", displayLanguageName: "Markdown" },
  pdf: { displayLanguageName: "PDF" },
};

export function extensionOf(filePath: string): string {
  const fileName = fileNameOf(filePath);
  const lastDotIndex = fileName.lastIndexOf(".");
  return lastDotIndex === -1 ? "" : fileName.slice(lastDotIndex + 1);
}

export function fileNameOf(filePath: string): string {
  return filePath.split("/").pop() ?? filePath;
}

export function prismLanguage(filePath: string): string | undefined {
  return fileTypeMetadataByExtension[extensionOf(filePath)]?.prismLanguageName;
}

export function displayLanguage(filePath: string | null): string {
  if (!filePath) {
    return "Markdown";
  }
  return (
    fileTypeMetadataByExtension[extensionOf(filePath)]?.displayLanguageName ??
    "Plain Text"
  );
}

export function isMarkdown(filePath: string): boolean {
  return extensionOf(filePath) === "md";
}
