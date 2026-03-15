# TermHop

[![Certified Shovelware](https://justin.searls.co/img/shovelware.svg)](https://justin.searls.co/shovelware/)

A Raycast extension for hopping to frequently-used directories in your terminal.

Configure up to 5 root directories (e.g., `~/Code`, `~/.config`), and TermHop
lists their subfolders for quick access. Select a folder and it opens in a new
Ghostty terminal tab or window.

## Setup

1. Install the extension in Raycast
2. Open extension preferences and set at least one root directory
3. Invoke the **Hop** command, pick a folder, done

## Preferences

| Preference | Description |
|---|---|
| Root Directory 1-5 | Directories to scan for subfolders |
| Terminal Application | Terminal emulator to use (Ghostty) |
| Open Mode | Open as a new tab or new window |

## Development

```bash
npm install
npm run dev    # Start Raycast dev mode
npm test       # Run tests
npm run lint   # Lint and format check
```
