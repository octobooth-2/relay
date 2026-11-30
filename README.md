# Relay

A local-first workload dashboard for a cybersecurity team: track incoming requests
and follow-ups, prioritize SLA risk, make team pressure visible, explain useful
handoffs, and see whose turn it is on each pull request.

## Open the app

Download or clone this repository, then open [`index.html`](index.html) in a modern
browser. No installation, build step, dependencies, or backend is required.

The app includes Overview, Work queue, Team workload, Pull requests, and Data
sources views, plus manual editing, reassignment, drag-and-drop, JSON import/export,
light/dark themes, and a command palette (`Cmd+K` / `Ctrl+K`).

State is saved in this browser's `localStorage`. Keep using the same browser and
location to retain it; browser storage rules for local files can vary. Export
JSON from Data sources to back up or transfer your workspace.

## Pitch clip

- [Watch/download the latest MP4](pitch/relay-pitch.mp4): 30 seconds, 1920x1080,
  30 fps, H.264, silent, with burned-in subtitles.
- [Matching subtitle file](pitch/relay-pitch.srt)
- [Poster](pitch/relay-pitch-poster.png), [opening frame](pitch/relay-pitch-opening.png),
  and [contact sheet](pitch/relay-pitch-contact-sheet.png)

The latest opening headline is:
**"Copilot Fusion, but for workload dispatching among your team".**

Open [`clip/clip.html`](clip/clip.html) locally to play the editable HTML/CSS/JS
timeline. Space pauses/resumes, the arrow keys seek one second, and `R` restarts.
The source and its screenshot assets are self-contained in `clip/`.

For frame capture, open `clip/clip.html?render` in a 1920x1080 browser viewport,
wait for the images to load, and call `window.renderAt(i / 30)` for frames 0-899.
Capture each as `frames/f_0000.jpg` through `frames/f_0899.jpg`.
On macOS with Swift and the Apple SDK available, the included utilities encode
and inspect those frames without third-party packages:

```sh
swift clip/encode.swift frames rendered-pitch.mp4 900 30 jpg
swift clip/verify.swift rendered-pitch.mp4 rendered-contact-sheet.png
```

## Prototype limitations

This is a demo with seeded data for four engineers and one manager, not a hosted
team service. Slack, Jira, and GitHub threads are represented through the common
data model and JSON import; there are **no live connectors, background sync,
authentication, or multi-user collaboration**.

Load, urgency, dispatch suggestions, SLA statistics, and the clip's numbers are
illustrative estimates based on demo data, not measured production outcomes.
Data stays in the current browser unless you explicitly export or share it.
Clearing browser storage can erase saved changes. The app is not a production
system for sensitive operational data.
