#!/usr/bin/env node
// Mica-Code-prompts – Importeur für Skills, Vorgaben und Systemprompts.
// Einzelne Datei, keine Abhängigkeiten außer Node.js (>= 18).
//
// Aufruf:
//   node import/import.mjs --harness opencode
//   node import/import.mjs --harness deepseek --components skills,rules,system-prompt
//   node import/import.mjs --harness cline --components all
//   node import/import.mjs --harness generic --config-dir <verzeichnis>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');

const HARNESSES = ['opencode', 'deepseek', 'cline', 'generic'];
const ALL_COMPONENTS = ['skills', 'rules', 'system-prompt', 'inline-charts'];
const DEFAULT_COMPONENTS = ['skills', 'rules', 'system-prompt'];

// Skill-Ordner: Quellordner liegt jeweils bei REPO/<src> und enthält SKILL.md.
const BASE_SKILLS = [
  { name: 'docx', src: 'skills und vorgaben/skills/docx/docx' },
  { name: 'draft-design-system', src: 'skills und vorgaben/skills/draft-design-system/draft-design-system' },
  { name: 'frontend-design', src: 'skills und vorgaben/skills/frontend-design/frontend-design' },
  { name: 'pdf', src: 'skills und vorgaben/skills/pdf/pdf' },
  { name: 'pdf-reading', src: 'skills und vorgaben/skills/pdf-reading/pdf-reading' },
  { name: 'pptx', src: 'skills und vorgaben/skills/pptx/pptx' },
  { name: 'xlsx', src: 'skills und vorgaben/skills/xlsx/xlsx' },
  { name: 'rust-gpui-hybrid-decorations', src: 'rust-gpui-hybrid-decorations' },
];
const INLINE_CHARTS_SKILLS = [
  { name: 'inline-charts', src: 'inline_charts/opencode/skills/inline-charts' },
];
const RULE_DOCS = [
  { name: 'design-vorgaben.md', src: 'skills und vorgaben/design-vorgaben.md' },
  { name: 'harness-vorgaben.md', src: 'skills und vorgaben/harness-vorgaben.md' },
  { name: 'office-vorgaben.md', src: 'skills und vorgaben/office-vorgaben.md' },
];
const SYSTEM_PROMPT_DOCS = [
  { name: 'SYSTEM-PROMPT.md', src: 'System-Prompt/SYSTEM-PROMPT.md' },
  { name: 'AGENTS.md', src: 'skills und vorgaben/AGENTS.md' },
];
const INLINE_CHARTS_DOCS = [
  { name: 'inline-charts.md', src: 'inline_charts/opencode/instructions/inline-charts.md' },
];

const BLOCK_BEGIN = '<!-- mica-code-prompts:begin';
const BLOCK_END = '<!-- mica-code-prompts:end -->';
const BLOCK_RE = /<!-- mica-code-prompts:begin[\s\S]*?<!-- mica-code-prompts:end -->/;

function usage() {
  return `Verwendung: node import/import.mjs --harness <name> [Optionen]

Harness:
  opencode    ~/.config/opencode  (Skills: skills/, Vorgaben: instructions/mica-code-prompts/ + opencode.json)
  deepseek    ~/.dsh              (Skills: profiles/desktop/skills/, Vorgaben: AGENTS.md)
  cline       ~/.cline            (Skills: skills/, Regeln: rules/mica-*.md)
  generic     --config-dir <dir>  (Skills: <dir>/skills/, Vorgaben: <dir>/instructions/)

Optionen:
  --harness <name>       Ziel-Harness (Pflicht, außer bei --list)
  --components <liste>   Komma-Liste: skills, rules, system-prompt, inline-charts, all
                         Standard: skills,rules,system-prompt
  --config-dir <pfad>    Ziel-Konfigurationsordner überschreiben (bei generic Pflicht)
  --dry-run              Nur anzeigen, was passieren würde
  --list                 Verfügbare Harnesse, Komponenten und Skills anzeigen
  --help                 Diese Hilfe anzeigen

Hinweis: Gleichnamige Skills werden ersetzt. opencode.json und AGENTS.md werden vor
Änderungen mit Zeitstempel gesichert (.bak-mica-<zeitstempel>). Das inline-charts-Plugin
selbst wird nicht installiert – nur Skill und Anleitung (siehe inline_charts/).`;
}

function parseArgs(argv) {
  const opts = {
    harness: null,
    components: null,
    configDir: null,
    dryRun: false,
    list: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    let key = arg;
    let value = null;
    const eq = arg.indexOf('=');
    if (arg.startsWith('--') && eq > 0) {
      key = arg.slice(0, eq);
      value = arg.slice(eq + 1);
    }
    const takeValue = () => {
      if (value !== null) return value;
      i += 1;
      if (i >= argv.length) throw new Error(`Wert fehlt für ${key}`);
      return argv[i];
    };
    if (key === '--harness') opts.harness = takeValue();
    else if (key === '--components') opts.components = takeValue();
    else if (key === '--config-dir') opts.configDir = takeValue();
    else if (key === '--dry-run') opts.dryRun = true;
    else if (key === '--list') opts.list = true;
    else if (key === '--help' || key === '-h') opts.help = true;
    else throw new Error(`Unbekannte Option: ${arg}`);
  }
  return opts;
}

function parseComponents(raw) {
  if (!raw) return new Set(DEFAULT_COMPONENTS);
  const set = new Set();
  for (const part of raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)) {
    if (part === 'all') {
      for (const c of ALL_COMPONENTS) set.add(c);
    } else if (ALL_COMPONENTS.includes(part)) {
      set.add(part);
    } else {
      throw new Error(`Unbekannte Komponente "${part}". Erlaubt: ${ALL_COMPONENTS.join(', ')}, all`);
    }
  }
  if (set.size === 0) throw new Error('--components darf nicht leer sein');
  return set;
}

function collectComponents(components) {
  const skills = [...BASE_SKILLS];
  const docs = [];
  if (components.has('rules')) docs.push(...RULE_DOCS);
  if (components.has('system-prompt')) docs.push(...SYSTEM_PROMPT_DOCS);
  if (components.has('inline-charts')) {
    skills.push(...INLINE_CHARTS_SKILLS);
    docs.push(...INLINE_CHARTS_DOCS);
  }
  return { skills, docs };
}

function defaultConfigDirs(home = os.homedir()) {
  const xdg = process.env.XDG_CONFIG_HOME;
  return {
    opencode: path.join(xdg || path.join(home, '.config'), 'opencode'),
    deepseek: path.join(home, '.dsh'),
    cline: path.join(home, '.cline'),
  };
}

function timestamp() {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, '');
}

function log(msg) {
  process.stdout.write(msg + '\n');
}

function assertSource(src) {
  const abs = path.join(REPO, src);
  if (!fs.existsSync(abs)) throw new Error(`Quelle fehlt im Repo: ${src}`);
  return abs;
}

function backupFile(file, dryRun) {
  if (!fs.existsSync(file)) return null;
  const ts = timestamp();
  let backup = `${file}.bak-mica-${ts}`;
  let n = 1;
  while (fs.existsSync(backup)) backup = `${file}.bak-mica-${ts}-${n++}`;
  if (!dryRun) fs.copyFileSync(file, backup);
  return backup;
}

function copySkill(skill, skillsDir, opts, { fixName = false } = {}) {
  const srcAbs = assertSource(skill.src);
  const dest = path.join(skillsDir, skill.name);
  const existed = fs.existsSync(dest);
  if (opts.dryRun) {
    log(`[dry-run] würde Skill ${skill.name} ${existed ? 'ersetzen' : 'kopieren'} → ${dest}`);
    return;
  }
  fs.mkdirSync(skillsDir, { recursive: true });
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(srcAbs, dest, { recursive: true });
  if (fixName) {
    // Cline verlangt, dass name im YAML-Frontmatter exakt dem Ordnernamen entspricht.
    const skillFile = path.join(dest, 'SKILL.md');
    let text = fs.readFileSync(skillFile, 'utf8');
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (m) {
      const fm = m[1];
      const nm = fm.match(/^name:\s*(.*)$/m);
      if (nm) {
        const rawName = nm[1].trim().replace(/^["']|["']$/g, '');
        if (rawName !== skill.name) {
          const fixedFm = fm.replace(/^name:\s*.*$/m, `name: ${skill.name}`);
          text = text.replace(m[0], m[0].replace(fm, fixedFm));
          fs.writeFileSync(skillFile, text, 'utf8');
          log(`  Hinweis: name in SKILL.md von "${rawName}" auf "${skill.name}" angepasst (Cline-Pflicht)`);
        }
      }
    }
  }
  log(`${existed ? 'ersetzt' : 'kopiert'}: Skill ${skill.name} → ${dest}`);
}

function copyDoc(doc, destDir, destName, opts) {
  const srcAbs = assertSource(doc.src);
  const dest = path.join(destDir, destName);
  if (opts.dryRun) {
    log(`[dry-run] würde Vorgabe ${doc.name} kopieren → ${dest}`);
    return dest;
  }
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(srcAbs, dest);
  log(`kopiert: ${doc.name} → ${dest}`);
  return dest;
}

function normKey(p) {
  const abs = path.resolve(p);
  return process.platform === 'win32' ? abs.toLowerCase() : abs;
}

function installOpencode(cfg, ctx) {
  const configDir = path.resolve(cfg.configDir || defaultConfigDirs().opencode);
  const skillsDir = path.join(configDir, 'skills');
  const configFile = path.join(configDir, 'opencode.json');

  // Vorabprüfung, damit bei ungültiger opencode.json nichts halb importiert wird.
  let oc = null;
  let original = null;
  if (ctx.docs.length > 0) {
    if (fs.existsSync(configFile)) {
      original = fs.readFileSync(configFile, 'utf8');
      try {
        oc = JSON.parse(original);
      } catch (err) {
        throw new Error(
          `${configFile} ist kein reines JSON (z. B. Kommentare oder Syntaxfehler): ${err.message}\n` +
            'Bitte die Datei zuerst korrigieren oder die Vorgaben manuell unter "instructions" eintragen.'
        );
      }
      if (oc === null || typeof oc !== 'object' || Array.isArray(oc)) {
        throw new Error(`${configFile}: Wurzel muss ein JSON-Objekt sein.`);
      }
      if (oc.instructions !== undefined && !Array.isArray(oc.instructions)) {
        throw new Error(`${configFile}: "instructions" muss ein Array sein.`);
      }
    } else {
      oc = { $schema: 'https://opencode.ai/config.json', instructions: [] };
    }
    if (!Array.isArray(oc.instructions)) oc.instructions = [];
  }

  for (const skill of ctx.skills) copySkill(skill, skillsDir, cfg);

  if (ctx.docs.length > 0) {
    const instrDir = path.join(configDir, 'instructions', 'mica-code-prompts');
    let added = 0;
    let existedBefore = original !== null;
    if (!cfg.dryRun) fs.mkdirSync(instrDir, { recursive: true });
    for (const doc of ctx.docs) {
      const dest = copyDoc(doc, instrDir, doc.name, cfg);
      const abs = path.resolve(dest);
      const key = normKey(abs);
      if (!oc.instructions.some((p) => typeof p === 'string' && normKey(path.resolve(configDir, p)) === key)) {
        oc.instructions.push(abs);
        added += 1;
      }
    }
    const next = JSON.stringify(oc, null, 2) + '\n';
    if (!existedBefore) {
      if (cfg.dryRun) {
        log(`[dry-run] würde ${configFile} anlegen und ${added} Vorgabe(n) registrieren`);
      } else {
        fs.mkdirSync(configDir, { recursive: true });
        fs.writeFileSync(configFile, next, 'utf8');
        log(`angelegt: ${configFile} (${added} Vorgabe(n) unter "instructions" registriert)`);
      }
    } else if (added > 0) {
      if (cfg.dryRun) {
        log(`[dry-run] würde ${configFile} um ${added} Vorgabe(n) ergänzen (Backup wird angelegt)`);
      } else {
        const backup = backupFile(configFile, false);
        fs.writeFileSync(configFile, next, 'utf8');
        log(`aktualisiert: ${configFile} (+${added} Vorgabe(n) in "instructions"; Backup: ${backup})`);
      }
    } else {
      log(`unverändert: ${configFile} (alle Vorgaben bereits registriert)`);
    }
  }

  log('');
  log('Nächste Schritte (OpenCode):');
  log('  1. Neue OpenCode-Session starten, damit die Vorgaben und Skills geladen werden.');
  if (ctx.docs.length > 0) log(`  2. Registrierung prüfen: "instructions" in ${configFile}`);
  log('  3. Optional das Inline-Charts-Plugin installieren: siehe inline_charts/opencode/plugin/README.md');
}

function buildAgentsBlock(docs) {
  const parts = docs.map((doc) => {
    const content = fs.readFileSync(assertSource(doc.src), 'utf8').trim();
    return `## ${doc.name}\n\nQuelle im Repo: \`${doc.src}\`\n\n${content}`;
  });
  return [
    `${BLOCK_BEGIN} – verwaltet von import/import.mjs; Änderungen innerhalb dieses Blocks werden beim nächsten Import überschrieben -->`,
    '# Importierte Vorgaben (Mica-Code-prompts)',
    '',
    parts.join('\n\n---\n\n'),
    BLOCK_END,
  ].join('\n');
}

function installDeepseek(cfg, ctx) {
  const root = path.resolve(cfg.configDir || defaultConfigDirs().deepseek);
  const skillsDir = path.join(root, 'profiles', 'desktop', 'skills');
  const agentsFile = path.join(root, 'AGENTS.md');

  for (const skill of ctx.skills) copySkill(skill, skillsDir, cfg);

  if (ctx.docs.length > 0) {
    const block = buildAgentsBlock(ctx.docs) + '\n';
    const existed = fs.existsSync(agentsFile);
    const existing = existed ? fs.readFileSync(agentsFile, 'utf8') : '';
    let next;
    if (BLOCK_RE.test(existing)) {
      next = existing.replace(BLOCK_RE, () => block.replace(/\n$/, ''));
      if (!next.endsWith('\n')) next += '\n';
    } else {
      next = (existing ? existing.replace(/\s*$/, '') + '\n\n' : '') + block;
    }
    if (cfg.dryRun) {
      log(`[dry-run] würde Vorgaben in ${agentsFile} ${existed ? (BLOCK_RE.test(existing) ? 'aktualisieren' : 'ergänzen') : 'anlegen'} (${ctx.docs.length} Dateien)`);
    } else if (next !== existing) {
      fs.mkdirSync(root, { recursive: true });
      let backup = null;
      if (existed) backup = backupFile(agentsFile, false);
      fs.writeFileSync(agentsFile, next, 'utf8');
      log(`${existed ? 'aktualisiert' : 'angelegt'}: ${agentsFile} (${ctx.docs.length} Vorgaben im verwalteten Block${backup ? `; Backup: ${backup}` : ''})`);
    } else {
      log(`unverändert: ${agentsFile}`);
    }
  }

  log('');
  log('Nächste Schritte (DeepSeek Harness):');
  log('  1. Neue DSH-Session starten.');
  log(`  2. Skills liegen unter ${skillsDir}`);
  if (ctx.docs.length > 0) log(`  3. Vorgaben lädt DSH automatisch aus ${agentsFile} (verwalteter Block).`);
  log('  4. Optional das Inline-Charts-Plugin installieren: siehe inline_charts/DeepSeek/README-LINUX.md bzw. inline_charts/DeepSeek/inline-charts/README.md');
}

function installCline(cfg, ctx) {
  const root = path.resolve(cfg.configDir || defaultConfigDirs().cline);
  const skillsDir = path.join(root, 'skills');
  const rulesDir = path.join(root, 'rules');

  for (const skill of ctx.skills) copySkill(skill, skillsDir, cfg, { fixName: true });

  for (const doc of ctx.docs) {
    const destName = `mica-${doc.name.toLowerCase()}`;
    copyDoc(doc, rulesDir, destName, cfg);
  }

  log('');
  log('Nächste Schritte (Cline):');
  log('  1. Neue Cline-Session bzw. neuen Task starten.');
  log(`  2. Skills liegen unter ${skillsDir}`);
  if (ctx.docs.length > 0) log(`  3. Regeln liegen unter ${rulesDir} (Dateien mit Präfix mica-).`);
  log('  4. Optional das Inline-Charts-Plugin installieren: siehe inline_charts/opencode/plugin/README.md (OpenCode-Fassung).');
}

function installGeneric(cfg, ctx) {
  if (!cfg.configDir) {
    throw new Error('--config-dir ist bei --harness generic Pflicht (Zielordner der Harness-Konfiguration).');
  }
  const root = path.resolve(cfg.configDir);
  const skillsDir = path.join(root, 'skills');
  const instrDir = path.join(root, 'instructions');

  for (const skill of ctx.skills) copySkill(skill, skillsDir, cfg);
  for (const doc of ctx.docs) copyDoc(doc, instrDir, doc.name, cfg);

  log('');
  log('Nächste Schritte (generic):');
  log(`  1. Skills liegen unter ${skillsDir}`);
  if (ctx.docs.length > 0) {
    log(`  2. Vorgaben liegen unter ${instrDir}. Sie werden nicht automatisch geladen –`);
    log('     die Dateien in der Harness-Konfiguration als Instruktionen/Systemprompt referenzieren.');
  }
  log('  3. Optional das Inline-Charts-Plugin installieren: siehe inline_charts/README bzw. Plugin-READMEs.');
}

function printList() {
  const dirs = defaultConfigDirs();
  log('Harnesse (Standard-Zielordner):');
  log(`  opencode   ${dirs.opencode}`);
  log('             Skills: <config>/skills/  |  Vorgaben: <config>/instructions/mica-code-prompts/ + Registrierung in opencode.json');
  log(`  deepseek   ${dirs.deepseek}`);
  log('             Skills: <config>/profiles/desktop/skills/  |  Vorgaben: <config>/AGENTS.md (verwalteter Block)');
  log(`  cline      ${dirs.cline}`);
  log('             Skills: <config>/skills/  |  Regeln: <config>/rules/mica-*.md');
  log('  generic    --config-dir <dir>');
  log('             Skills: <dir>/skills/  |  Vorgaben: <dir>/instructions/');
  log('');
  log('Komponenten:');
  log(`  skills (Standard): ${BASE_SKILLS.map((s) => s.name).join(', ')}`);
  log(`  rules (Standard): ${RULE_DOCS.map((d) => d.name).join(', ')}`);
  log(`  system-prompt (Standard): ${SYSTEM_PROMPT_DOCS.map((d) => d.name).join(', ')}`);
  log(`  inline-charts (optional): Skill ${INLINE_CHARTS_SKILLS.map((s) => s.name).join(', ')} + Vorgabe ${INLINE_CHARTS_DOCS.map((d) => d.name).join(', ')}`);
  log('  all: alle vier Komponenten');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    log(usage());
    return;
  }
  if (opts.list) {
    printList();
    return;
  }
  if (!opts.harness) throw new Error('--harness fehlt. Erlaubt: ' + HARNESSES.join(', '));
  const harness = opts.harness.toLowerCase();
  if (!HARNESSES.includes(harness)) {
    throw new Error(`Unbekanntes Harness "${opts.harness}". Erlaubt: ${HARNESSES.join(', ')}`);
  }
  const components = parseComponents(opts.components);
  const ctx = collectComponents(components);
  // Quellen früh prüfen.
  for (const skill of ctx.skills) {
    assertSource(skill.src);
    if (!fs.existsSync(path.join(REPO, skill.src, 'SKILL.md'))) {
      throw new Error(`Skill-Quelle ohne SKILL.md: ${skill.src}`);
    }
  }
  for (const doc of ctx.docs) assertSource(doc.src);

  log(`Mica-Code-prompts-Import → Harness: ${harness}${opts.dryRun ? ' (Dry-Run)' : ''}`);
  log(`Komponenten: ${[...components].join(', ')}`);
  log('');

  if (harness === 'opencode') installOpencode(opts, ctx);
  else if (harness === 'deepseek') installDeepseek(opts, ctx);
  else if (harness === 'cline') installCline(opts, ctx);
  else installGeneric(opts, ctx);
}

try {
  main();
} catch (err) {
  process.stderr.write(`Fehler: ${err.message}\n`);
  process.exitCode = 1;
}
