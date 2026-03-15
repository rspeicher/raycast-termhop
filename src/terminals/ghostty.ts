import { execFileSync } from "child_process";
import { runAppleScript } from "run-applescript";
import { TerminalEmulator, OpenMode } from "./types";

function shellQuote(str: string): string {
  return "'" + str.replace(/'/g, "'\"'\"'") + "'";
}

async function openNewWindow(directoryPath: string): Promise<void> {
  const quoted = shellQuote(directoryPath);
  execFileSync("open", [
    "-na",
    "Ghostty.app",
    "--args",
    "-e",
    "/bin/zsh",
    "-c",
    `cd ${quoted} && exec /bin/zsh`,
  ]);
}

async function openNewTab(directoryPath: string): Promise<void> {
  const quoted = shellQuote(directoryPath);

  const isRunning = await runAppleScript(
    'tell application "System Events" to (name of processes) contains "Ghostty"',
  );

  if (isRunning !== "true") {
    // Not running — just open a new window instead
    return openNewWindow(directoryPath);
  }

  await runAppleScript(`
    tell application "Ghostty"
      tell application "Finder" to activate
      activate
    end tell
    tell application "System Events"
      tell process "Ghostty"
        set frontmost to true
      end tell
    end tell
    delay 0.3
    tell application "System Events"
      tell process "Ghostty"
        keystroke "t" using {command down}
        delay 0.2
        keystroke "cd ${quoted}" & return
      end tell
    end tell
  `);
}

export const ghostty: TerminalEmulator = {
  supportedModes: ["new-tab", "new-window"],

  async openDirectory(directoryPath: string, mode: OpenMode): Promise<void> {
    if (mode === "new-window") {
      return openNewWindow(directoryPath);
    }
    return openNewTab(directoryPath);
  },
};
