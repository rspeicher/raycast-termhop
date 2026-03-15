export type OpenMode = "new-tab" | "new-window";

export interface TerminalEmulator {
  supportedModes: OpenMode[];
  openDirectory(path: string, mode: OpenMode): Promise<void>;
}
