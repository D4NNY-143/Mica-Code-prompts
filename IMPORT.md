# Import in ein Harness

Dieses Dokument richtet sich an Menschen und KI-Agenten, die den Auftrag bekommen, dieses Repository in ein Harness zu importieren (z. B. „Importiere die Skills, Vorgaben und Systemprompts aus diesem Repo in OpenCode / DeepSeek Harness / Cline“). Alle Dateien des Repositories sind eigenständig und frei von hostspezifischen Namen, Quellangaben und persönlichen Pfaden; der Import arbeitet ausschließlich mit den lokalen Dateien.

## 1. Schnellweg (Node.js ≥ 18)

```sh
git clone https://github.com/D4NNY-143/Mica-Code-prompts.git
cd Mica-Code-prompts
node import/import.mjs --harness <opencode|deepseek|cline|generic>
```

| Harness | Aufruf | Standardziel | Was der Import schreibt |
| --- | --- | --- | --- |
| OpenCode | `--harness opencode` | `~/.config/opencode` (Windows: `%USERPROFILE%\.config\opencode`) | Skills nach `skills/<name>/`; Vorgaben nach `instructions/mica-code-prompts/` und Registrierung als absolute Pfade im Array `instructions` von `opencode.json` |
| DeepSeek Harness (DSH) | `--harness deepseek` | `~/.dsh` | Skills nach `profiles/desktop/skills/<name>/`; Vorgaben als verwalteter Block in `~/.dsh/AGENTS.md` (wird von DSH als globale Instruktion geladen) |
| Cline | `--harness cline` | `~/.cline` | Skills nach `skills/<name>/`; Regeln nach `rules/mica-*.md` |
| Generisch | `--harness generic --config-dir <ordner>` | `<ordner>` | Skills nach `<ordner>/skills/<name>/`; Vorgaben nach `<ordner>/instructions/` (müssen in der Harness-Konfiguration selbst referenziert werden) |

### Optionen

| Option | Bedeutung |
| --- | --- |
| `--harness <name>` | Ziel-Harness: `opencode`, `deepseek`, `cline` oder `generic` |
| `--components <liste>` | Komma-Liste aus `skills`, `rules`, `system-prompt`, `inline-charts`, `all`. Standard: `skills,rules,system-prompt` |
| `--config-dir <pfad>` | Ziel-Konfigurationsordner überschreiben (bei `generic` Pflicht) |
| `--dry-run` | Nur anzeigen, was passieren würde; nichts schreiben |
| `--list` | Harnesse, Standardziele und Komponenten auflisten |
| `--help` | Hilfe anzeigen |

### Verhalten und Sicherungen

- **Skills mit gleichem Namen werden ersetzt** (Ordner `<ziel>/skills/<name>/` wird vor dem Kopieren gelöscht). Andere Skills bleiben unangetastet.
- **`opencode.json`**: Vorhandene Einträge und alle übrigen Schlüssel bleiben erhalten; neue Vorgabepfade werden nur ergänzt. Vor einer Änderung wird eine Sicherung `opencode.json.bak-mica-<zeitstempel>` angelegt. Ist die Datei kein reines JSON (z. B. Kommentare im JSONC-Stil), bricht der Import vor jeder Änderung mit einer Meldung ab.
- **`~/.dsh/AGENTS.md`**: Die Vorgaben stehen in einem Block zwischen `<!-- mica-code-prompts:begin ... -->` und `<!-- mica-code-prompts:end -->`. Eigener Inhalt außerhalb des Blocks bleibt erhalten; vor einer Änderung entsteht eine Sicherung `AGENTS.md.bak-mica-<zeitstempel>`.
- **Cline**: Regeln heißen `mica-*.md`. Bei Skills, deren YAML-Frontmatter-`name` nicht dem Ordnernamen entspricht (z. B. `inline-charts`), wird `name` in der kopierten `SKILL.md` auf den Ordnernamen angepasst, weil Cline Gleichheit verlangt.
- **Wiederholter Import** ist idempotent: unveränderte Registrierungen werden nicht neu geschrieben und erzeugen kein zusätzliches Backup.
- **Das inline-charts-Plugin wird nicht installiert.** Der optionale Bereich `inline-charts` kopiert nur den Skill `inline-charts` und die Anweisung `inline-charts.md`. Plugin-Installation: siehe `inline_charts/opencode/plugin/README.md` (OpenCode) bzw. `inline_charts/DeepSeek/README-LINUX.md` und `inline_charts/DeepSeek/inline-charts/README.md` (DeepSeek Harness).

## 2. Was importiert wird

| Komponente | Quellen im Repo |
| --- | --- |
| `skills` | `skills und vorgaben/skills/<name>/<name>/` für `docx`, `draft-design-system`, `frontend-design`, `pdf`, `pdf-reading`, `pptx`, `xlsx`; `rust-gpui-hybrid-decorations/` |
| `rules` | `skills und vorgaben/design-vorgaben.md`, `skills und vorgaben/harness-vorgaben.md`, `skills und vorgaben/office-vorgaben.md` |
| `system-prompt` | `System-Prompt/SYSTEM-PROMPT.md`, `skills und vorgaben/AGENTS.md` |
| `inline-charts` (optional) | Skill `inline_charts/opencode/skills/inline-charts/` und Anweisung `inline_charts/opencode/instructions/inline-charts.md` |

Nicht automatisch importiert: `Tokenverbrauch/` (nur Dokumentation, kein `SKILL.md`), die Werkzeuge unter `lm-studio cached tokens/` und `lm-studio scaling/` sowie die Plugins unter `inline_charts/`.

Die Paketbeschreibung mit Inhalt und Lesereihenfolge steht in [`skills und vorgaben/README.md`](skills%20und%20vorgaben/README.md).

## 3. Manueller Import (ohne Node)

### OpenCode

1. **Skills:** Für jeden Skill aus `skills und vorgaben/skills/<name>/<name>/` den inneren Ordner nach `~/.config/opencode/skills/<name>/` kopieren. Zusätzlich `rust-gpui-hybrid-decorations/` nach `~/.config/opencode/skills/rust-gpui-hybrid-decorations/` kopieren. Optional: `inline_charts/opencode/skills/inline-charts/` nach `~/.config/opencode/skills/inline-charts/`.
2. **Vorgaben:** Ordner `~/.config/opencode/instructions/mica-code-prompts/` anlegen und hineinkopieren: `design-vorgaben.md`, `harness-vorgaben.md`, `office-vorgaben.md`, `AGENTS.md` (alle aus `skills und vorgaben/`), `SYSTEM-PROMPT.md` (aus `System-Prompt/`), optional `inline-charts.md` (aus `inline_charts/opencode/instructions/`).
3. **Registrieren:** In `~/.config/opencode/opencode.json` im Array `"instructions"` die absoluten Pfade der kopierten Dateien ergänzen, z. B. `"C:\\Users\\<name>\\.config\\opencode\\instructions\\mica-code-prompts\\design-vorgaben.md"` bzw. unter Linux/macOS `"/home/<name>/.config/opencode/instructions/mica-code-prompts/design-vorgaben.md"`. Datei vorher sichern.
4. **Session neu starten.**

### DeepSeek Harness (DSH)

1. **Skills:** Die Skill-Ordner nach `~/.dsh/profiles/desktop/skills/<name>/` kopieren (gleiche Quellen wie oben).
2. **Vorgaben und Systemprompt:** Den Inhalt von `design-vorgaben.md`, `harness-vorgaben.md`, `office-vorgaben.md`, `AGENTS.md` und `SYSTEM-PROMPT.md` in `~/.dsh/AGENTS.md` einfügen (oder den Importeur verwenden, der einen klar markierten Block verwaltet). DSH lädt `~/.dsh/AGENTS.md` als globale Instruktion.
3. **Session neu starten.**

### Cline

1. **Skills:** Die Skill-Ordner nach `~/.cline/skills/<name>/` kopieren. Darauf achten, dass `name` im YAML-Frontmatter exakt dem Ordnernamen entspricht (bei `inline-charts` ggf. `name: inline-charts` setzen).
2. **Regeln:** Die Vorgaben nach `~/.cline/rules/` kopieren, z. B. als `mica-design-vorgaben.md`, `mica-harness-vorgaben.md`, `mica-office-vorgaben.md`, `mica-agents.md`, `mica-system-prompt.md`, optional `mica-inline-charts.md`.
3. **Neue Cline-Session bzw. neuen Task starten.**

### Generisch

`node import/import.mjs --harness generic --config-dir <ordner>` kopiert Skills nach `<ordner>/skills/` und Vorgaben nach `<ordner>/instructions/`. Die Dateien aus `instructions/` müssen in der Harness-Konfiguration als Instruktionen bzw. Systemprompt referenziert werden.

## 4. Nach dem Import prüfen

- **OpenCode:** `opencode.json` enthält die Pfade unter `"instructions"`; `~/.config/opencode/skills/` enthält die Skill-Ordner mit `SKILL.md`. Neue Session starten und die Skills in der Skill-Liste prüfen.
- **DeepSeek Harness:** `~/.dsh/AGENTS.md` enthält den Block mit den Vorgaben; `~/.dsh/profiles/desktop/skills/` enthält die Skill-Ordner. Neue Session starten.
- **Cline:** `~/.cline/skills/` und `~/.cline/rules/` enthalten die importierten Ordner bzw. `mica-*.md`-Dateien. Neue Session starten.
- **Inline-Charts:** Ohne installiertes Plugin funktionieren die Werkzeuge `inline_mermaid`, `inline_vega`, `serve_mermaid`, `serve_vega` nicht; der Skill bleibt dann wirkungslos. Plugin bei Bedarf nach Anleitung installieren.

## 5. Rückgängig machen

- Importierte Skill-Ordner unter `skills/` löschen.
- **OpenCode:** Den Ordner `instructions/mica-code-prompts/` löschen und die zugehörigen Pfade aus `opencode.json` entfernen; alternativ das Backup `opencode.json.bak-mica-<zeitstempel>` zurückspielen.
- **DeepSeek Harness:** Den Block zwischen `<!-- mica-code-prompts:begin ... -->` und `<!-- mica-code-prompts:end -->` aus `~/.dsh/AGENTS.md` entfernen (oder Backup zurückspielen); existiert die Datei nur wegen des Imports, kann sie gelöscht werden.
- **Cline:** `~/.cline/rules/mica-*.md` löschen.

## 6. Hinweise für ausführende Agenten

- Nur in den Ziel-Konfigurationsordner des jeweiligen Harness schreiben; keine fremden Dateien überschreiben oder löschen.
- Vor Änderungen an `opencode.json` oder `AGENTS.md` eine Sicherung anlegen.
- `opencode.json` nicht mit Kommentaren oder geratenem Inhalt überschreiben; bei ungültigem JSON den Import abbrechen und dem Nutzer die Datei und den Fehler nennen.
- Keine Plugins, Pakete oder Abhängigkeiten ungefragt installieren oder Netzwerkaufrufe ausführen; der Import selbst braucht nur das lokale Repository.
- Wenn das Harness nicht in der Tabelle steht, `--harness generic --config-dir <ordner>` verwenden oder die Dateien manuell gemäß Abschnitt 3 kopieren und den Nutzer über den Ablageort informieren.
- Nach dem Import das Ergebnis prüfen (Abschnitt 4) und dem Nutzer knapp berichten, wohin was kopiert wurde und welche Dateien gesichert wurden.
