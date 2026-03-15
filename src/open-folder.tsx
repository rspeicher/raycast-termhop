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
