# Adaptive UI Demo

A self-contained browser application demonstrating AI-driven adaptive user interfaces.

## Quick Start

1. Unzip the archive
2. Open `adaptive_ui_demo/index.html` in any modern browser (Chrome, Edge, Firefox)
3. No server or installation required — all logic runs client-side

## What It Demonstrates

| Adaptive Behavior | Mechanism |
|---|---|
| Navigation reordering | Sidebar items sort by click frequency in real time |
| Progressive disclosure | Advanced and Expert panels unlock as expertise score rises |
| Contextual tooltips | Verbose for beginners, terse for experts |
| AI Quick Access | Top-3 most-used features surfaced as shortcuts |
| Time-aware theming | Auto dark mode after 7 PM unless user overrides |
| Font size control | User preference persisted across sessions |

## Expertise Scoring Algorithm

`expertScore = speedScore (0-50) + breadthScore (0-50)`

- **speedScore** — derived from average milliseconds between clicks (faster = higher score)  
- **breadthScore** — number of distinct features explored × 7, capped at 50

Score thresholds: Beginner `0–29` | Intermediate `30–64` | Expert `65–100`

## File Structure

```
adaptive_ui_demo/
├── index.html      # App shell and all panel content
├── style.css       # CSS custom properties for all three themes
├── adaptive.js     # AdaptiveEngine — all behavioral tracking and adaptation logic
└── README.md       # This file
```

## Technologies

- Vanilla JavaScript (ES6+) — no framework dependencies  
- CSS Custom Properties for real-time theme switching  
- localStorage for cross-session preference persistence  
- Rule-based AI heuristics for expertise inference

## AI Disclosure

This project was built with the assistance of **Claude (Anthropic)** via Cowork mode.  
Claude generated the adaptive logic, layout, and styling based on research-backed principles  
of adaptive user interfaces and intelligent human-computer interaction.

## GitHub

Repository URL: https://github.com/westinpals8/adaptive-ui-demo  
*(Create this repository and push the contents of this folder)*
