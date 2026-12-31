# Overview

## Skills (each `skills/<name>/SKILL.md`)

| Group | Skill | Purpose |
|---|---|---|
| Image and chart | prompt-to-image | Generate image: FLUX, otherwise local code |
| Image and chart | inline-charts | Draw charts (chart_bars, chart_vega, chart_mermaid) |
| Image and chart | serve-inline | Show image/chart in chat response |
| Image and chart | serve-artifact | Output image/chart as file |
| Office | docx, pptx, xlsx, pdf, pdf-reading | Documents |
| Design | frontend-design, draft-design-system | UI and design systems |
| Code | rust-gpui-hybrid-decorations | Window decoration with Rust/GPUI |

## Other folders

- `plugins/inline-charts/`: MCP plugin (target: `~/.vibe/plugins/inline-charts/`)
- `tools/`: LM Studio tools
- `docs/`: Previous READMEs of packages and token consumption
- Root: rules and system prompt

Skills for Vibe Desktop: Copy folders from `skills/` to `~/.vibe/skills/`.
The older texts still mention "seven skills"; there are now twelve.

## Changes compared to the original

1. rust-gpui-hybrid-decorations: `description` in quotes (YAML was invalid), SHA256SUMS adjusted.
2. serve-artifact: new `scripts/render_chart.py` generates HTML and PNG from chart arguments (requires Node; for PNG Chrome/Edge/Chromium, for centering Pillow). serve-inline references it.
3. prompt-to-image: new `scripts/render_scene.py` for arbitrary motifs (`--scene-file`), format in `references/szenen-format.md`.
4. prompt-to-image: `randomize_seed=false`, prompt length and `gradio=none` documented.
5. Plugin: value label on longest bar no longer protrudes into divider line (`view/style.css`).

Not tested: Vibe Desktop itself, FLUX call, Edge under Windows.
