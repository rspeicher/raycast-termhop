import * as fs from "fs";
import * as path from "path";

export interface FolderEntry {
  name: string;
  fullPath: string;
  rootPath: string;
}

export interface DiscoverResult {
  folders: FolderEntry[];
  skippedRoots: string[];
}

export function discoverFolders(rootPaths: string[]): DiscoverResult {
  const folders: FolderEntry[] = [];
  const skippedRoots: string[] = [];

  for (const rootPath of rootPaths) {
    if (!rootPath || !rootPath.trim()) continue;

    let dirEntries: fs.Dirent[];
    try {
      dirEntries = fs.readdirSync(rootPath, { withFileTypes: true });
    } catch {
      skippedRoots.push(rootPath);
      continue;
    }

    for (const dirent of dirEntries) {
      if (!dirent.isDirectory()) continue;
      if (dirent.name.startsWith(".")) continue;

      folders.push({
        name: dirent.name,
        fullPath: path.join(rootPath, dirent.name),
        rootPath,
      });
    }
  }

  folders.sort((a, b) => a.name.localeCompare(b.name));
  return { folders, skippedRoots };
}
