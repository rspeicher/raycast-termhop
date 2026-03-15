import { runAppleScript } from "run-applescript";
import { TerminalEmulator, OpenMode } from "./types";

function shellQuote(str: string): string {
  return "'" + str.replace(/'/g, "'\"'\"'") + "'";
}

export const ghostty: TerminalEmulator = {
  supportedModes: ["new-tab", "new-window"],

  async openDirectory(directoryPath: string, mode: OpenMode): Promise<void> {
    const quotedPath = shellQuote(directoryPath);
    const keystroke = mode === "new-tab" ? "t" : "n";

    const isRunning = await runAppleScript(
      'tell application "System Events" to (name of processes) contains "Ghostty"',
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
            keystroke "cd ${quotedPath}" & return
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
            keystroke "cd ${quotedPath}" & return
            delay 0.3
            keystroke "clear" & return
          end tell
        end tell
      `);
    }
  },
};
