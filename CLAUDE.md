# Raycast Extension, name to be determined

I want very-quick access to directories I regularly need to interact with in the
terminal. The current workflow of "Open terminal, `cd /some/path/I/always/go/to`
is too repetitive and slow.

I want to be able to define any number of "root" directories, and each direct
subfolder of those directories becomes a potential argument we select from a
list (via fuzzy matching or a direct list and keyboard arrows) and then open a
new Ghostty terminal tab in that folder, ready to go.

Personally I only need Ghostty support, but it would be nice to support any
number of terminal emulators if we decide to distribute this.

We should expect and handle a subdirectory in one root folder having the same
name in another root folder. For example, if I've added `~/.config` and
`~/Code/` is root directories, and both folders have a subdirectory (argument)
called `ghostty`, we have to show both options in the selection list and
differentiate them clearly.

## Raycast

It should be a Raycast extension where I can open Raycast, type
`[command]<space>` and after hitting <kbd>Space</kbd> or <kbd>Tab</kbd>
(whatever Raycast supports) we're now filtering the list of folder arguments.

Raycast documentation: https://developers.raycast.com/
