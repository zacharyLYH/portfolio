export function routePathForFile(filePath: string): string {
  const lastSlashIndex = filePath.lastIndexOf("/");
  const lastDotIndex = filePath.lastIndexOf(".");
  const extensionlessPath =
    lastDotIndex > lastSlashIndex
      ? filePath.slice(0, lastDotIndex)
      : filePath;

  return `/${extensionlessPath}`;
}
