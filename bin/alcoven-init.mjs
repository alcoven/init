#!/usr/bin/env node

import { scaffoldProject, VERSION } from "../lib/scaffold.mjs";

const HELP_TEXT = `Usage: alcoven-init [options]

Scaffold a plain-file shared project memory folder for Claude Code, Codex, and Cursor.
No account required locally; open it in Alcoven Cloud whenever teammates or clients join.

Options:
  -n, --name <name>   Project name (defaults to the target folder name)
  -d, --dir <path>    Target directory (defaults to the current directory)
  -f, --force         Overwrite existing scaffold files
  -h, --help          Show this help text
  -v, --version       Show version number

Examples:
  npx @alcoven/init
  npx @alcoven/init --name "Q3 Platform Migration" --dir ./project-memory
  npx @alcoven/init --force
`;

function parseArgs(argv) {
  const opts = {
    dir: process.cwd(),
    name: undefined,
    force: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "-v" || arg === "--version") {
      opts.version = true;
    } else if (arg === "-f" || arg === "--force") {
      opts.force = true;
    } else if (arg === "-n" || arg === "--name") {
      const value = argv[++i];
      if (!value || value.startsWith("-")) {
        throw new Error(`Missing value for ${arg}`);
      }
      opts.name = value;
    } else if (arg.startsWith("--name=")) {
      const value = arg.slice("--name=".length);
      if (!value) throw new Error("Missing value for --name");
      opts.name = value;
    } else if (arg === "-d" || arg === "--dir") {
      const value = argv[++i];
      if (!value || value.startsWith("-")) {
        throw new Error(`Missing value for ${arg}`);
      }
      opts.dir = value;
    } else if (arg.startsWith("--dir=")) {
      const value = arg.slice("--dir=".length);
      if (!value) throw new Error("Missing value for --dir");
      opts.dir = value;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\nRun "alcoven-init --help" for usage.\n`);
    process.exit(1);
  }

  if (opts.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  if (opts.version) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }

  let result;
  try {
    result = scaffoldProject({
      dir: opts.dir,
      name: opts.name,
      force: opts.force,
    });
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }

  const lines = [`Alcoven project memory ready for "${result.projectName}" in ${result.dir}`, ""];

  if (result.created.length > 0) {
    lines.push("Created:");
    for (const file of result.created) lines.push(`  + ${file}`);
  }
  if (result.overwritten.length > 0) {
    lines.push("Overwritten:");
    for (const file of result.overwritten) lines.push(`  ~ ${file}`);
  }
  if (result.skipped.length > 0) {
    lines.push("Skipped (already exist; pass --force to overwrite):");
    for (const file of result.skipped) lines.push(`  - ${file}`);
  }

  lines.push(
    "",
    "Next steps:",
    "1. Use locally right away:",
    "   Claude Code reads CLAUDE.md (which imports @AGENTS.md).",
    "   Codex and Cursor read AGENTS.md directly.",
    "   Edit overview.md, then ask your AI to check overview.md and decisions/README.md.",
    "",
    "2. Add Alcoven's open MIT skills:",
    "   npx skills add alcoven/skills --skill product-coach",
    "   Full catalog: https://alcoven.co/skills",
    "",
    "3. Open the same project for teammates on Claude web, ChatGPT Business, or clients:",
    "   Sign in at https://app.alcoven.co/ai",
    "   Or add Alcoven to Claude Code over MCP:",
    "   claude mcp add --scope user --transport http alcoven https://app.alcoven.co/mcp",
    ""
  );

  process.stdout.write(lines.join("\n"));
}

main();
