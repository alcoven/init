# `@alcoven/init`

Scaffold a plain-file shared project memory folder in five seconds. Zero dependencies, zero account required locally.

Claude Code reads `CLAUDE.md` (which imports `@AGENTS.md`). Codex and Cursor read `AGENTS.md` directly. Every AI session starts from the same overview, settled decisions on record, open tasks, and project skills.

When a colleague on Claude web, ChatGPT Business, or a client needs access to the same project, open it in Alcoven Cloud in one command.

## Quick start

Run in any project directory with Node 20 or newer:

```sh
npx @alcoven/init
```

Or pass an explicit project name and target folder:

```sh
npx @alcoven/init --name "Checkout Rebuild" --dir ./project-memory
```

## Options

| Flag | Short | Description |
|---|---|---|
| `--name <name>` | `-n` | Project name written into the generated files (defaults to the target folder name). |
| `--dir <path>` | `-d` | Target directory to scaffold into (defaults to the current working directory). |
| `--force` | `-f` | Overwrite existing files. Without `--force`, existing files are preserved and reported as skipped. |
| `--help` | `-h` | Print CLI usage and exit. |
| `--version` | `-v` | Print package version and exit. |

## What it creates

```text
.
├── overview.md          # Project goal, scope, constraints, roles, and links
├── AGENTS.md            # Operating protocol for Codex, Cursor, and Claude Code
├── CLAUDE.md            # Imports @AGENTS.md plus Claude Code quick notes
├── decisions/
│   └── README.md        # Decision on record index and template
├── tasks/
│   └── README.md        # Plain markdown tasks (Status: open / done, Owner, Due)
└── skills/
    └── README.md        # Agent Skills guide and npx skills add commands
```

`CLAUDE.md` starts with `@AGENTS.md` so you maintain one operating protocol for Claude Code, Codex, and Cursor without duplicating rules across files.

Existing files are never overwritten unless you pass `--force`.

## Add open MIT skills

Alcoven publishes 20 open-source MIT skills in the Agent Skills format ([alcoven.co/skills](https://alcoven.co/skills)):

```sh
npx skills add alcoven/skills --skill product-coach
```

## Share with teammates and clients via Alcoven Cloud

Local markdown files cover coding agents inside your repository. When a colleague on Claude web, a teammate on ChatGPT Business, or a client needs the same live project memory with per-folder permissions and attributed writes:

1. Open [app.alcoven.co/ai](https://app.alcoven.co/ai) to create or join a project.
2. Add Alcoven to Claude Code over remote MCP:

```sh
claude mcp add --scope user --transport http alcoven https://app.alcoven.co/mcp
```

Learn more at [alcoven.co/connect](https://alcoven.co/connect).

## License

MIT. Copyright (c) 2026 Deep Node Studios Yazılım ve Teknoloji Limited Şirketi (Alcoven).
