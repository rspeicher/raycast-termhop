# Quick Folder Opener Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Raycast extension that lists subfolders of configured root directories and opens them in Ghostty terminal.

**Architecture:** Single command (`open-folder`) reads up to 5 root directory paths from Raycast preferences, enumerates their direct non-hidden subdirectories, and presents them in a flat alphabetical `List`. Selecting a folder invokes an AppleScript-based Ghostty launcher that opens a new tab or window at that path. AppleScript keystroke simulation is the only available mechanism for Ghostty automation — there is no CLI, URL scheme, or native API.

**Tech Stack:** TypeScript, React, Raycast API, Node.js `fs` module, `run-applescript` npm package

**Spec:** `docs/superpowers/specs/2026-03-15-quick-folder-opener-design.md`

---

## Chunk 1: Project Scaffolding and Folder Discovery

### Task 1: Scaffold the Raycast extension

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `src/open-folder.tsx` (placeholder)
- Create: `vitest.config.ts`
- Create: `assets/extension-icon.png` (placeholder)

- [ ] **Step 1: Create `package.json`**

```json
{
  "$schema": "https://www.raycast.com/schemas/extension.json",
  "name": "quick-folder-opener",
  "title": "Quick Folder Opener",
  "description": "Quickly open frequently-used directories in Ghostty",
  "icon": "extension-icon.png",
  "author": "rspeicher",
  "categories": ["Productivity"],
  "license": "MIT",
  "platforms": ["macOS"],
  "commands": [
    {
      "name": "open-folder",
      "title": "Open Folder",
      "description": "Browse and open a project folder in your terminal",
      "mode": "view"
    }
  ],
  "preferences": [
    {
      "name": "rootDirectory1",
      "title": "Root Directory 1",
      "description": "First root directory to scan for subfolders",
      "type": "directory",
      "required": true
    },
    {
      "name": "rootDirectory2",
      "title": "Root Directory 2",
      "description": "Second root directory to scan for subfolders",
      "type": "directory",
      "required": false
    },
    {
      "name": "rootDirectory3",
      "title": "Root Directory 3",
      "description": "Third root directory to scan for subfolders",
      "type": "directory",
      "required": false
    },
    {
      "name": "rootDirectory4",
      "title": "Root Directory 4",
      "description": "Fourth root directory to scan for subfolders",
      "type": "directory",
      "required": false
    },
    {
      "name": "rootDirectory5",
      "title": "Root Directory 5",
      "description": "Fifth root directory to scan for subfolders",
      "type": "directory",
      "required": false
    },
    {
      "name": "terminalApp",
      "title": "Terminal Application",
      "description": "Which terminal emulator to use",
      "type": "dropdown",
      "required": true,
      "default": "ghostty",
      "data": [
        { "title": "Ghostty", "value": "ghostty" }
      ]
    },
    {
      "name": "openMode",
      "title": "Open Mode",
      "description": "How to open the folder in the terminal",
      "type": "dropdown",
      "required": true,
      "default": "new-tab",
      "data": [
        { "title": "New Tab", "value": "new-tab" },
        { "title": "New Window", "value": "new-window" }
      ]
    }
  ],
  "dependencies": {
    "@raycast/api": "^1.93.3",
    "run-applescript": "^7.0.0"
  },
  "devDependencies": {
    "@raycast/eslint-config": "^1.0.11",
    "@types/node": "22.13.14",
    "@types/react": "19.0.12",
    "eslint": "^9.23.0",
    "prettier": "^3.5.3",
    "typescript": "^5.8.2",
    "vitest": "^3.1.1"
  },
  "scripts": {
    "build": "ray build",
    "dev": "ray develop",
    "fix-lint": "ray lint --fix",
    "lint": "ray lint",
    "prepublishOnly": "echo \"Error: no publish\" && exit 1",
    "publish": "npx @raycast/api@latest publish",
    "test": "vitest run"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "lib": ["ES2023"],
    "module": "node16",
    "target": "ES2022",
    "moduleResolution": "node16",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "jsx": "react-jsx"
  },
  "include": ["src/**/*", "raycast-env.d.ts"]
}
```

- [ ] **Step 3: Create placeholder `src/open-folder.tsx`**

```tsx
import { List } from "@raycast/api";

export default function Command() {
  return (
    <List>
      <List.EmptyView title="Coming soon" />
    </List>
  );
}
```

- [ ] **Step 4: Create `vitest.config.ts`**

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
});
```

- [ ] **Step 5: Create a placeholder extension icon**

Run:
```bash
mkdir -p assets
sips -z 512 512 --setProperty format png /System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/GenericFolderIcon.icns --out assets/extension-icon.png 2>/dev/null || printf '\x89PNG\r\n\x1a\n' > assets/extension-icon.png
```

This copies the macOS generic folder icon, or creates a minimal PNG stub if that
fails. Replace with a proper icon later. Raycast looks in `assets/` by default.

- [ ] **Step 6: Install dependencies and verify the extension loads**

Run:
```bash
npm install
npm run dev
```

Open Raycast, search for "Open Folder". Verify the placeholder empty view appears.

- [ ] **Step 7: Commit**

```bash
git add package.json tsconfig.json vitest.config.ts src/open-folder.tsx assets/
git commit -m "Scaffold Raycast extension with preferences and placeholder command"
```

---

### Task 2: Implement folder discovery with tests (TDD)

**Files:**
- Create: `src/folders.ts`
- Create: `src/folders.test.ts`

- [ ] **Step 1: Write the test file with all test cases**

```typescript
// src/folders.test.ts
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { discoverFolders } from "./folders";

describe("discoverFolders", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "folders-test-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function makeDir(...segments: string[]): string {
    const dir = path.join(tmpDir, ...segments);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  it("returns subdirectories of a single root", () => {
    const root = makeDir("root1");
    makeDir("root1", "alpha");
    makeDir("root1", "beta");

    const { folders } = discoverFolders([root]);

    expect(folders).toEqual([
      { name: "alpha", fullPath: path.join(root, "alpha"), rootPath: root },
      { name: "beta", fullPath: path.join(root, "beta"), rootPath: root },
    ]);
  });

  it("excludes hidden directories", () => {
    const root = makeDir("root2");
    makeDir("root2", "visible");
    makeDir("root2", ".hidden");

    const { folders } = discoverFolders([root]);

    expect(folders).toEqual([
      { name: "visible", fullPath: path.join(root, "visible"), rootPath: root },
    ]);
  });

  it("excludes files, only returns directories", () => {
    const root = makeDir("root3");
    makeDir("root3", "subdir");
    fs.writeFileSync(path.join(root, "file.txt"), "hello");

    const { folders } = discoverFolders([root]);

    expect(folders).toEqual([
      { name: "subdir", fullPath: path.join(root, "subdir"), rootPath: root },
    ]);
  });

  it("merges and sorts subdirectories from multiple roots alphabetically", () => {
    const root1 = makeDir("rootA");
    const root2 = makeDir("rootB");
    makeDir("rootA", "zebra");
    makeDir("rootB", "apple");

    const { folders } = discoverFolders([root1, root2]);

    expect(folders).toEqual([
      { name: "apple", fullPath: path.join(root2, "apple"), rootPath: root2 },
      { name: "zebra", fullPath: path.join(root1, "zebra"), rootPath: root1 },
    ]);
  });

  it("handles duplicate folder names across roots", () => {
    const root1 = makeDir("rootX");
    const root2 = makeDir("rootY");
    makeDir("rootX", "ghostty");
    makeDir("rootY", "ghostty");

    const { folders } = discoverFolders([root1, root2]);

    expect(folders).toHaveLength(2);
    expect(folders[0].name).toBe("ghostty");
    expect(folders[1].name).toBe("ghostty");
    expect(folders[0].rootPath).not.toBe(folders[1].rootPath);
  });

  it("skips roots that do not exist and reports them", () => {
    const root = makeDir("rootReal");
    makeDir("rootReal", "child");
    const fake = path.join(tmpDir, "nonexistent");

    const { folders, skippedRoots } = discoverFolders([fake, root]);

    expect(folders).toEqual([
      { name: "child", fullPath: path.join(root, "child"), rootPath: root },
    ]);
    expect(skippedRoots).toEqual([fake]);
  });

  it("skips empty roots without reporting them as errors", () => {
    const root = makeDir("emptyRoot");

    const { folders, skippedRoots } = discoverFolders([root]);

    expect(folders).toEqual([]);
    expect(skippedRoots).toEqual([]);
  });

  it("filters out blank/empty root paths", () => {
    const root = makeDir("validRoot");
    makeDir("validRoot", "proj");

    const { folders } = discoverFolders(["", root, "  "]);

    expect(folders).toEqual([
      { name: "proj", fullPath: path.join(root, "proj"), rootPath: root },
    ]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/folders.test.ts`
Expected: FAIL — `Cannot find module './folders'`

- [ ] **Step 3: Implement `discoverFolders`**

The function returns both the discovered folders and any root paths that were
skipped (missing or inaccessible), so the UI layer can show Toast warnings.

```typescript
// src/folders.ts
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/folders.test.ts`
Expected: All 8 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/folders.ts src/folders.test.ts
git commit -m "Add folder discovery module with tests

Enumerates direct non-hidden subdirectories of root paths,
merges across multiple roots, and sorts alphabetically."
```

---

## Chunk 2: Terminal Launcher and Main Command

### Task 3: Implement the terminal emulator interface and Ghostty launcher

**Files:**
- Create: `src/terminals/types.ts`
- Create: `src/terminals/ghostty.ts`

- [ ] **Step 1: Create the terminal emulator interface**

```typescript
// src/terminals/types.ts
export type OpenMode = "new-tab" | "new-window";

export interface TerminalEmulator {
  supportedModes: OpenMode[];
  openDirectory(path: string, mode: OpenMode): Promise<void>;
}
```

- [ ] **Step 2: Implement the Ghostty launcher**

Uses the `run-applescript` package — same approach as the existing Raycast
Ghostty extension. Key patterns borrowed from that extension:

- **Finder focus trick**: Activate Finder first, then Ghostty, to ensure
  reliable foreground focus when Ghostty is already running.
- **Path escaping**: Escape `"`, `\`, and `$` in paths before embedding in
  AppleScript strings to prevent injection and handle special characters.
- **Delays**: Brief pauses between keystrokes to let the terminal settle.

```typescript
// src/terminals/ghostty.ts
import { runAppleScript } from "run-applescript";
import { TerminalEmulator, OpenMode } from "./types";

function escapeForAppleScript(str: string): string {
  return str.replace(/(["\\\$])/g, "\\$1");
}

export const ghostty: TerminalEmulator = {
  supportedModes: ["new-tab", "new-window"],

  async openDirectory(directoryPath: string, mode: OpenMode): Promise<void> {
    const escapedPath = escapeForAppleScript(directoryPath);
    const keystroke = mode === "new-tab" ? "t" : "n";

    const isRunning = await runAppleScript(
      'tell application "System Events" to (name of processes) contains "Ghostty"'
    );

    if (isRunning === "true") {
      await runAppleScript(`
        tell application "Finder" to activate
        delay 0.1
        tell application "Ghostty" to activate
        delay 0.3
        tell application "System Events"
          tell process "Ghostty"
            keystroke "${keystroke}" using {command down}
            delay 0.2
            keystroke "cd ${escapedPath}" & return
            delay 0.3
            keystroke "clear" & return
          end tell
        end tell
      `);
    } else {
      await runAppleScript(`
        tell application "Ghostty" to activate
        delay 1.0
        tell application "System Events"
          tell process "Ghostty"
            keystroke "cd ${escapedPath}" & return
            delay 0.3
            keystroke "clear" & return
          end tell
        end tell
      `);
    }
  },
};
```

- [ ] **Step 3: Commit**

```bash
git add src/terminals/types.ts src/terminals/ghostty.ts
git commit -m "Add terminal emulator interface and Ghostty implementation

Uses run-applescript with keystroke simulation, matching the
patterns from the existing Raycast Ghostty extension: Finder
focus trick, path escaping, and delays between keystrokes."
```

---

### Task 4: Wire up the main command

**Files:**
- Modify: `src/open-folder.tsx`

- [ ] **Step 1: Implement the full command component**

The command uses a terminal registry to look up the emulator by preference value,
shows Toast warnings for any root directories that couldn't be read, and renders
two `List.Section` groups: root directories at the top, subfolders below.

```tsx
// src/open-folder.tsx
import {
  List,
  ActionPanel,
  Action,
  Icon,
  showToast,
  Toast,
  getPreferenceValues,
  openExtensionPreferences,
} from "@raycast/api";
import { useEffect, useMemo } from "react";
import { discoverFolders, FolderEntry } from "./folders";
import { ghostty } from "./terminals/ghostty";
import { OpenMode, TerminalEmulator } from "./terminals/types";

const terminals: Record<string, TerminalEmulator> = {
  ghostty,
};

interface Preferences {
  rootDirectory1: string;
  rootDirectory2?: string;
  rootDirectory3?: string;
  rootDirectory4?: string;
  rootDirectory5?: string;
  terminalApp: string;
  openMode: OpenMode;
}

export default function Command() {
  const preferences = getPreferenceValues<Preferences>();
  const openMode = preferences.openMode;
  const terminal = terminals[preferences.terminalApp];

  const roots = [
    preferences.rootDirectory1,
    preferences.rootDirectory2,
    preferences.rootDirectory3,
    preferences.rootDirectory4,
    preferences.rootDirectory5,
  ].filter((r): r is string => !!r);

  const { folders, skippedRoots } = useMemo(
    () => discoverFolders(roots),
    [JSON.stringify(roots)],
  );

  useEffect(() => {
    for (const root of skippedRoots) {
      showToast({
        style: Toast.Style.Failure,
        title: "Root directory not found",
        message: root,
      });
    }
  }, [JSON.stringify(skippedRoots)]);

  async function openPath(directoryPath: string) {
    try {
      await terminal.openDirectory(directoryPath, openMode);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to open folder",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  if (roots.length === 0) {
    return (
      <List>
        <List.EmptyView
          title="No Root Directories Configured"
          description="Add at least one root directory in extension preferences."
          actions={
            <ActionPanel>
              <Action title="Open Preferences" onAction={openExtensionPreferences} />
            </ActionPanel>
          }
        />
      </List>
    );
  }

  return (
    <List searchBarPlaceholder="Search folders...">
      <List.Section title="Root Directories">
        {roots.map((root) => (
          <List.Item
            key={`root-${root}`}
            title={root.replace(/^\/Users\/[^/]+/, "~")}
            icon={Icon.HardDrive}
            actions={
              <ActionPanel>
                <Action title="Open in Terminal" onAction={() => openPath(root)} />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
      <List.Section title="Folders">
        {folders.map((folder) => (
          <List.Item
            key={folder.fullPath}
            title={folder.name}
            subtitle={folder.rootPath}
            icon={Icon.Folder}
            actions={
              <ActionPanel>
                <Action title="Open in Terminal" onAction={() => openPath(folder.fullPath)} />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  );
}
```

- [ ] **Step 2: Verify in Raycast**

Run: `npm run dev`

1. Open Raycast, search "Open Folder"
2. Verify root directories appear in preferences
3. Configure at least one root directory
4. Verify subfolders appear in the list with root paths as subtitles
5. Select a folder and verify Ghostty opens a new tab at that path

- [ ] **Step 3: Test error cases manually**

1. Remove a configured root directory from disk, reopen command — verify Toast warning for the missing root and remaining folders still appear
2. Set all root directory preferences to empty — verify EmptyView appears
3. Quit Ghostty, select a folder — verify Ghostty launches and opens the folder (the "not running" code path)

- [ ] **Step 4: Commit**

```bash
git add src/open-folder.tsx
git commit -m "Wire up main command with folder list and Ghostty integration

Lists discovered folders with root path subtitles, opens
selected folder in Ghostty via the terminal launcher."
```

---

### Task 5: Final cleanup and verification

- [ ] **Step 1: Run all tests**

Run: `npx vitest run`
Expected: All tests pass

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: No errors. Fix any that appear.

- [ ] **Step 3: Full manual smoke test**

1. `npm run dev`
2. Configure 2+ root directories in Raycast preferences
3. Open the command, verify all subfolders appear sorted alphabetically
4. Verify folders with the same name across roots both appear with different subtitles
5. Select a folder — Ghostty opens a new tab at that path
6. Change open mode preference to "New Window" — verify new window opens instead
7. Type to filter — verify fuzzy matching works

- [ ] **Step 4: Final commit if any fixes were needed**

```bash
git add -A
git commit -m "Fix lint and cleanup from smoke testing"
```
