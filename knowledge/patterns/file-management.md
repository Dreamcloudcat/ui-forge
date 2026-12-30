---
id: file-management
title: File management
tags: [pattern, collection, upload]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [floating-cards, spinner-only-loading, modal-overuse]
---

# File management

## When to use

- Users upload, organize, find, preview, share, and delete files or folders.

## Primary user tasks

1. Upload files.
2. Find a file by name, type, or date.
3. Open or preview a file.
4. Move, rename, share, or delete files.

## Information hierarchy

1. Breadcrumb path of the current folder.
2. Upload and "New folder" actions; search.
3. File list: name with type icon, modified date, size, owner.
4. Selection bar when files are selected.
5. Preview panel or page for the selected file.

## Recommended layout

- List view by default (`data-table` rules); optional grid view for images.
- Preview opens in a side panel at ≥ {{breakpoint.lg}} and a full page below.
- Upload drop zone covers the list area while dragging.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Upload | `input type="file" multiple` behind a labeled button, plus drag and drop | Add files |
| Upload progress | `progress` per file with name and percent | Show upload state |
| File list | `table` | Browse and sort |
| Breadcrumb | `nav aria-label="Breadcrumb"` | Location |
| Rename | Inline `input` with Enter to save, Escape to cancel | Rename |
| Move | Dialog with folder tree | Relocate |

## Core interactions

- Drag and drop is always paired with a button; never the only way to upload.
- Uploads show per-file progress, allow cancel, and continue while the user navigates.
- Name conflicts ask: Replace, Keep both, or Skip.
- Delete moves to trash with Undo; permanent delete confirms.
- Type icons are a recognized scanning aid; they include the file type in text for screen readers.

## States

| State | Behavior |
| --- | --- |
| loading | List skeleton rows; breadcrumb renders immediately. |
| empty | Empty folder: "This folder is empty." with "Upload files" and a drop hint. |
| populated | Folders first, then files, sorted by name by default. |
| error | Failed upload row shows reason ("File exceeds 100 MB limit") and "Retry"; other uploads continue. |
| disabled | Read-only folders hide upload and show "View only" near the title. |
| success | "3 files uploaded" status; new files highlighted for 2 seconds. |
| focus | After rename, focus returns to the renamed item; after delete, to the next item. |
| mobile | List with name, date, and size on two lines; actions in a per-row menu; upload via a header button. |

## Mobile

- No drag and drop; upload button opens the system picker including camera.
- Long-press is never the only way to select; a "Select" mode button is available.

## Keyboard and accessibility

- Arrow keys move through the list only if implemented as a grid; otherwise Tab through links and menus.
- Upload progress announced at start and finish, not every percent.
- Drop zone has a text instruction and a button alternative.

## Anti-patterns

- Uploading files only via a modal.
- Full-screen spinner while a folder loads.
- Each file as a shadowed card in list view.

## Acceptance checklist

- [ ] Upload works by button and by drag and drop.
- [ ] Per-file progress with cancel and retry.
- [ ] Name conflict resolution offered.
- [ ] Delete is undoable or confirmed.
- [ ] Empty folder state has an upload action.
- [ ] Upload size and type limits stated before upload.
