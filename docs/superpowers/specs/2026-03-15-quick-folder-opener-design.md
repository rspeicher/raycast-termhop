# Quick Folder Opener — Raycast Extension Design

## Problem

Navigating to frequently-used directories in the terminal is repetitive: open a
terminal, type `cd /some/long/path`. This extension provides instant access to
directories you care about via Raycast's fuzzy-matching launcher.

## Solution

A single Raycast command that lists the direct subfolders of user-configured
root directories. Selecting a folder opens it in a new Ghostty terminal tab
(or window), ready to go.

## Architecture

Three layers, each in its own module:

```
Preferences (root paths, terminal, open mode)
        |
        v
  Folder Discovery
   (fs.readdirSync)
        |
        v
  List Component
   (List.Item per folder)
        |  user selects
        v
  Terminal Launcher
   (Ghostty: AppleScript)
```

### 1. Folder Discovery (`src/folders.ts`)

Reads `rootDirectory1` through `rootDirectory5` from Raycast preferences.
For each non-empty root:

- Verify the directory exists (skip with Toast warning if not)
- Enumerate direct subdirectories via `fs.readdirSync` + `fs.statSync`
- Exclude hidden directories (names starting with `.`)
- Return a flat array of `{ name: string; fullPath: string; rootPath: string }`

Results are sorted alphabetically by folder name. Duplicate names across roots
are expected and handled by the presentation layer (subtitle shows the root).

### 2. List Presentation (`src/open-folder.tsx`)

A React component using Raycast's `List` with two `List.Section` groups:

- **"Root Directories" section** — the configured root directories themselves
  as selectable items at the top of the list
  - **title**: Root path (e.g., `~/Code`)
  - **icon**: `Icon.Folder`
  - **action**: On Enter, opens the root directory in the terminal
- **"Folders" section** — all discovered subfolders
  - **title**: Folder name (e.g., `ghostty`)
  - **subtitle**: Root path it came from (e.g., `~/.config`)
  - **icon**: `Icon.Folder`
  - **action**: On Enter, calls the terminal launcher with the full path
- Built-in Raycast filtering handles fuzzy search (no custom logic)
- When no roots are configured, shows `List.EmptyView` directing the user to
  extension preferences

### 3. Terminal Launcher (`src/terminals/`)

#### Interface (`src/terminals/types.ts`)

```typescript
type OpenMode = "new-tab" | "new-window";

interface TerminalEmulator {
  supportedModes: OpenMode[];
  openDirectory(path: string, mode: OpenMode): Promise<void>;
}
```

#### Ghostty Implementation (`src/terminals/ghostty.ts`)

Uses AppleScript via `osascript` to control Ghostty:

- **new-tab**: Activate Ghostty, Cmd+T for a new tab, send
  `cd <path> && clear\n`
- **new-window**: Activate Ghostty, Cmd+N for a new window, send
  `cd <path> && clear\n`
- If Ghostty is not running, launch it first, then send the cd command

Future terminal emulators are added as new files in `src/terminals/`,
each implementing the `TerminalEmulator` interface, and registered in a
`terminalApp` dropdown preference.

## Preferences (`package.json`)

| Name             | Type        | Required | Description                         |
|------------------|-------------|----------|-------------------------------------|
| `rootDirectory1` | `directory` | Yes      | First root directory (folder picker) |
| `rootDirectory2` | `directory` | No       | Second root directory               |
| `rootDirectory3` | `directory` | No       | Third root directory                |
| `rootDirectory4` | `directory` | No       | Fourth root directory               |
| `rootDirectory5` | `directory` | No       | Fifth root directory                |
| `terminalApp`    | `dropdown`  | Yes      | Terminal emulator (default: Ghostty) |
| `openMode`       | `dropdown`  | Yes      | How to open: new-tab or new-window  |

## Error Handling

- **Root directory missing**: Skip, show Toast warning
- **Root directory empty**: Skip silently
- **No roots configured**: `List.EmptyView` prompting user to configure
- **Ghostty not installed**: Catch AppleScript error, show Toast
- **Permission denied on directory**: Skip that root, show Toast warning

No retry logic. These are configuration issues the user resolves themselves.

## Project Structure

```
raycast-something/
├── package.json
├── tsconfig.json
├── src/
│   ├── open-folder.tsx
│   ├── folders.ts
│   └── terminals/
│       ├── types.ts
│       └── ghostty.ts
```

## Testing

Unit tests cover folder discovery only (`src/folders.ts`):

- Correct subdirectories returned for valid roots
- Missing root directories are skipped
- Empty root directories are skipped
- Hidden directories are excluded
- Duplicate folder names across roots both appear with correct root paths

Terminal launcher and UI are validated manually through Raycast dev mode.
