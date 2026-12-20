const WRITINGS_PATH_PREFIX = "writings/";

export function isWritingPath(filePath: string | null): filePath is string {
  return filePath?.startsWith(WRITINGS_PATH_PREFIX) ?? false;
}

export function writingPathOf(relativePath: string): string {
  return `${WRITINGS_PATH_PREFIX}${relativePath}`;
}

export function writingRelativePathOf(filePath: string): string {
  return filePath.slice(WRITINGS_PATH_PREFIX.length);
}
