# Mica-Code-prompts

Portable prompts, skills, guidelines, and tools for agentic coding harnesses
(OpenCode, DeepSeek Harness, Cline, and comparable systems). The contents are
written so they can be imported into other harnesses.

## Import into a harness

You can ask your agent directly:

> Import the skills, guidelines, and system prompts from
> https://github.com/D4NNY-143/Mica-Code-prompts into this harness.
> Follow `IMPORT.md`.

Or import from the command line (Node.js ≥ 18):

```sh
git clone https://github.com/D4NNY-143/Mica-Code-prompts.git
cd Mica-Code-prompts

node import/import.mjs --harness opencode      # OpenCode
node import/import.mjs --harness deepseek      # DeepSeek Harness (DSH)
node import/import.mjs --harness cline         # Cline
node import/import.mjs --harness generic --config-dir <target-dir>
```

By default, skills, guidelines, and system prompts are imported. With
`--components all` the optional `inline-charts` section is added as well;
`--dry-run` shows what would happen without writing anything. All options,
targets, and manual import without Node are described in [`IMPORT.md`](IMPORT.md).

## Contents

| Folder | Description |
| --- | --- |
| `AGENTS.md` | System prompt / general guideline (import entry point) |
| `skills/` | Portable skills: `docx`, `draft-design-system`, `frontend-design`, `pdf`, `pdf-reading`, `pptx`, `xlsx`, `inline-charts`, `rust-gpui-hybrid-decorations`, `prompt-to-image`, `serve-inline`, `serve-artifact` |
| `design-vorgaben.md` | Design rules for HTML, charts, and design systems |
| `harness-vorgaben.md` | Working method, tools, MCP, skills, trust boundaries |
| `office-vorgaben.md` | DOCX/PPTX/XLSX/PDF rules and mandatory rendering QA |
| `SYSTEM-PROMPT.md` | Compact, harness-independent system prompt |
| `UEBERSICHT.md` | German overview |
| `manifest.json` | SHA-256 and size manifest for all files except itself |
| `plugins/` | Offline plugin bundles (inline-charts for OpenCode and DSH) |
| `tools/` | LM Studio cached-tokens proxy and GGUF metadata scaling tools |
| `import/` | Import tool `import.mjs` for OpenCode, DeepSeek Harness, Cline, and generic targets |

## What the import covers

| Component | Content |
| --- | --- |
| `skills` | All skill folders under `skills/` |
| `guidelines` | `design-vorgaben.md`, `harness-vorgaben.md`, `office-vorgaben.md` |
| `system-prompt` | `SYSTEM-PROMPT.md`, `AGENTS.md` |
| `inline-charts` (optional) | Inline-charts skill and instruction |

Not imported automatically: documentation-only folders without `SKILL.md`, the
tools under `tools/`, and the plugin bundles under `plugins/` (install those
manually per their READMEs if needed).

## Notes

- All files are self-contained and cleaned: no host-specific names, no source
  references, and no personal paths in file names or contents.
- Paths in guides and scripts are relative, dynamic (`%~dp0`, `$HOME`,
  `%USERPROFILE%`), or placeholders (e. g. `<ABSOLUTE_PATH_TO_THIS_FOLDER>`).
  Adjust placeholders to your environment before running examples.
- No credentials or API keys are contained in this repository.
- The SHA-256 manifest (`manifest.json`) is verified; `.gitattributes` prevents
  line-ending conversion so the hashes stay valid on all systems.
- License terms vary per subfolder. Parts of `skills/rust-gpui-hybrid-decorations/`
  (files with SPDX header under `references/compositor/` and `references/tests/`)
  are under GPL-3.0-or-later; see the `LICENSE` there. No license is stated for
  the remaining files.
- Use at your own risk; the scripts partly modify files and system settings (e. g.
  GGUF metadata, autostart). Back up beforehand.
