# Mica-Code-prompts

Sammlung portabler Vorgaben, Skills, Systemprompts und Werkzeuge für agentische Coding-Harnesse (OpenCode, DeepSeek Harness, Cline und vergleichbare Systeme). Die Inhalte sind so geschrieben, dass sie sich in andere Harnesse importieren lassen.

## Import in ein Harness

Du kannst deinen Agenten direkt beauftragen:

> Importiere die Skills, Vorgaben und Systemprompts aus https://github.com/D4NNY-143/Mica-Code-prompts in dieses Harness. Folge dabei `IMPORT.md`.

Oder du importierst selbst per Kommandozeile (Node.js ≥ 18):

```sh
git clone https://github.com/D4NNY-143/Mica-Code-prompts.git
cd Mica-Code-prompts

node import/import.mjs --harness opencode      # OpenCode
node import/import.mjs --harness deepseek      # DeepSeek Harness (DSH)
node import/import.mjs --harness cline         # Cline
node import/import.mjs --harness generic --config-dir <zielordner>
```

Standardmäßig werden Skills, Vorgaben und Systemprompts importiert. Mit `--components all` kommt zusätzlich der optionale Bereich `inline-charts` dazu; mit `--dry-run` siehst du zuerst nur, was passieren würde. Alle Optionen, Ziele und der manuelle Import ohne Node stehen in [`IMPORT.md`](IMPORT.md).

## Inhalt

| Ordner | Beschreibung |
| --- | --- |
| [`System-Prompt/`](System-Prompt/) | Kompakter, harness-unabhängiger Systemprompt: Sprache, Tool-Nutzung, Websuche, direkter Antwortstil. |
| [`skills und vorgaben/`](skills%20und%20vorgaben/) | Portables Vorgaben-, Skill- und Systemprompt-Paket: `AGENTS.md`, `design-vorgaben.md`, `harness-vorgaben.md`, `office-vorgaben.md`, sieben Skills (`docx`, `pdf`, `pdf-reading`, `pptx`, `xlsx`, `frontend-design`, `draft-design-system`) sowie Rohquellen unter `raw/`. Einstieg: [`skills und vorgaben/README.md`](skills%20und%20vorgaben/README.md). |
| [`inline_charts/`](inline_charts/) | Inline-Diagramme und Charts im Chat, offline gebündelt mit Mermaid, Vega, Vega-Lite und vega-embed. `opencode/` enthält Plugin, Anweisung und Skill; `DeepSeek/` das DSH-Bundle samt Linux-Installationsanleitung. |
| [`rust-gpui-hybrid-decorations/`](rust-gpui-hybrid-decorations/) | Portables Skill-Paket für hybride Mica-Fensterdekoration: GPUI-App besitzt Titelleiste und Ziehen, der Wayland-Compositor zeichnet nur die Fensterknöpfe. |
| [`Tokenverbrauch/`](Tokenverbrauch/) | Dokumentation zum Auslesen des OpenCode-Token- und Kostenverbrauchs aus der lokalen SQLite-Datenbank (gesamt, pro Modell, Provider, Session und Nachricht). Liegt nur als Dokumentation bei und wird nicht als Skill installiert. |
| [`lm-studio cached tokens/`](lm-studio%20cached%20tokens/) | Transparenter Node-Proxy vor LM Studio, der `usage.prompt_tokens_details.cached_tokens` in Antworten ergänzt, mit Windows-Autostart-Skripten. |
| [`lm-studio scaling/`](lm-studio%20scaling/) | Python-Skripte und Dokumentation, um die GGUF-Metadaten einer Gemma-4-12B-Datei auf 1M Kontext zu patchen (4-Byte-Änderung, ohne Neukonvertierung). |
| [`import/`](import/) | Importwerkzeug `import.mjs` für OpenCode, DeepSeek Harness, Cline und generische Ziele. |

## Was der Import übernimmt

| Komponente | Inhalt |
| --- | --- |
| `skills` | `docx`, `draft-design-system`, `frontend-design`, `pdf`, `pdf-reading`, `pptx`, `xlsx`, `rust-gpui-hybrid-decorations` |
| `rules` | `design-vorgaben.md`, `harness-vorgaben.md`, `office-vorgaben.md` |
| `system-prompt` | `SYSTEM-PROMPT.md`, `AGENTS.md` |
| `inline-charts` (optional) | Skill `inline-charts` + Anweisung `inline-charts.md` |

Das **inline-charts-Plugin** wird nicht automatisch installiert; die passende Anleitung steht unter [`inline_charts/opencode/plugin/README.md`](inline_charts/opencode/plugin/README.md) und [`inline_charts/DeepSeek/README-LINUX.md`](inline_charts/DeepSeek/README-LINUX.md).

## Hinweise

- Alle Dateien sind eigenständig und bereinigt: keine hostspezifischen Namen, keine Quellangaben und keine persönlichen Pfade in Dateinamen oder Inhalten.
- Pfade in Anleitungen und Skripten sind relativ, dynamisch (`%~dp0`, `$HOME`, `%USERPROFILE%`) oder Platzhalter (z. B. `<ABSOLUTER_PFAD_ZU_DIESEM_ORDNER>`). Vor dem Ausführen von Beispielen die Platzhalter an die eigene Umgebung anpassen.
- Es befinden sich keine Zugangsdaten oder API-Schlüssel in diesem Repository.
- Die SHA-256-Manifeste (`skills und vorgaben/manifest.json`, `inline_charts/DeepSeek/MANIFEST.sha256`) sind abgeglichen; `.gitattributes` verhindert Zeilenenden-Umwandlung, damit die Hashes auf allen Systemen gültig bleiben.
- Die Lizenzbedingungen sind je Unterordner unterschiedlich. Teile von `rust-gpui-hybrid-decorations/` (Dateien mit SPDX-Kopf unter `references/compositor/` und `references/tests/`) stehen unter GPL-3.0-or-later, siehe dortige `LICENSE`. Für die übrigen Dateien ist keine Lizenz angegeben.
- Nutzung auf eigenes Risiko; die Skripte ändern teilweise Dateien und Systemeinstellungen (z. B. GGUF-Metadaten, Autostart). Vorher Backup anlegen.
