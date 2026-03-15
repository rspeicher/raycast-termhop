/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Root Directory 1 - First root directory to scan for subfolders */
  "rootDirectory1": string,
  /** Root Directory 2 - Second root directory to scan for subfolders */
  "rootDirectory2"?: string,
  /** Root Directory 3 - Third root directory to scan for subfolders */
  "rootDirectory3"?: string,
  /** Root Directory 4 - Fourth root directory to scan for subfolders */
  "rootDirectory4"?: string,
  /** Root Directory 5 - Fifth root directory to scan for subfolders */
  "rootDirectory5"?: string,
  /** Terminal Application - Which terminal emulator to use */
  "terminalApp": "ghostty",
  /** Open Mode - How to open the folder in the terminal */
  "openMode": "new-tab" | "new-window"
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `open-folder` command */
  export type OpenFolder = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `open-folder` command */
  export type OpenFolder = {}
}

