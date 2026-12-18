import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const PKG = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

export const VERSION = PKG.version;

export function deriveProjectName(targetDir, explicitName) {
  const trimmed = typeof explicitName === "string" ? explicitName.trim() : "";
  if (trimmed) return trimmed;

  const folder = basename(resolve(targetDir));
  const words = folder
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!words) return "My Project";

  return words.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

export function buildFiles(projectName, dateStr = new Date().toISOString().slice(0, 10)) {
  return [
    {
      path: "overview.md",
      content: `# ${projectName}

Last updated: ${dateStr}

## Goal

State the outcome this project is meant to deliver, and how you will tell it worked.

## Scope

- Included: list the deliverables, folders, or repositories inside this project.
- Excluded: list what sits outside this project so people and agents do not drift into it.

## Constraints

- Deadlines, budget ceilings, technical limits, or compliance rules that bind every decision.

## Roles

Keep roles and ownership clear using roles rather than placeholder names.

- **Project owner (you):** final call on scope, priorities, and external commitments.
- **Your colleague (engineering / design / operations):** areas they own and review before changes ship.
- **Your client (if applicable):** approvals they hold and files they may see.
- **AI agents (Claude Code, Codex, Cursor):** read this overview and \`decisions/README.md\` before acting, and write settled outcomes back under the asking person's name.

## Key links

- Repository: add git remote or issue tracker URL.
- Live docs or staging: add URLs members and agents should reference.
`,
    },
    {
      path: "AGENTS.md",
      content: `# ${projectName}: Agent Operating Protocol

Every AI agent working in this project follows this file. Claude Code imports it from \`CLAUDE.md\`; Codex and Cursor read it directly.

## Before starting work

1. Read \`overview.md\` to check the project goal, scope, and constraints.
2. Read \`decisions/README.md\` to check every settled decision on record before proposing changes.
3. Read \`tasks/README.md\` to see what is open, who owns each item, and any confirmed dates.
4. Check \`skills/\` for any specialist \`SKILL.md\` that matches the task and follow it.

## Recording settled choices

- When a choice is settled that a future session might otherwise reopen, write a decision record in \`decisions/YYYY-MM-DD-<slug>.md\` using the template in \`decisions/README.md\`, then link it in \`decisions/README.md\`.
- Treat decisions on record as settled. If new evidence conflicts with an existing decision, stop that step, point to the decision file, and wait for the owner to confirm before changing it.

## Tracking open work

- Record concrete follow-ups and deliverables in \`tasks/README.md\` (or individual files under \`tasks/\`).
- Every task carries \`Status: open\` or \`Status: done\`, an \`Owner\` role, and an optional \`Due\` date.
- Close finished work by switching \`Status: open\` to \`Status: done\`. Keep closed items so the next person can verify what happened.

## Attribution and confirmation

- Keep every write attributed: state who asked, what changed, and which files or decisions it rests on.
- Show proposed edits to \`overview.md\` or existing decision records and wait for the person's confirmation before overwriting settled text.
- Write concrete, verifiable facts. Keep placeholders in square brackets until real numbers exist.

## Sharing beyond this computer

When a colleague on Claude web, ChatGPT Business, or a client needs access to this same shared project memory, open it in Alcoven Cloud (\`https://app.alcoven.co/ai\`) or open it over MCP (\`https://app.alcoven.co/mcp\`).
`,
    },
    {
      path: "CLAUDE.md",
      content: `@AGENTS.md

# ${projectName}: Claude Code Notes

This file imports \`AGENTS.md\` so Claude Code, Codex, and Cursor follow the same rules from one source of truth.

## Quick start in Claude Code

- Start every session by reading \`overview.md\` and \`decisions/README.md\`.
- Before changing an existing decision on record or \`overview.md\`, show the proposed diff and wait for confirmation.
- When specialist skills exist in \`skills/\` (or \`.claude/skills/\`), read the matching \`SKILL.md\` before beginning that work.

## Open in Alcoven Cloud (optional)

When teammates outside the terminal or clients need the same project memory, add Alcoven's remote MCP server once:

\`\`\`sh
claude mcp add --scope user --transport http alcoven https://app.alcoven.co/mcp
\`\`\`

Then sign in at \`https://app.alcoven.co/ai\` to open this project across Claude Code, Claude web, Codex, Cursor, and ChatGPT Business.
`,
    },
    {
      path: "decisions/README.md",
      content: `# ${projectName}: Decisions on Record

Settled choices live here so you, your colleague, and every AI agent work from the same record instead of re-debating answered questions.

## Active decisions

Add one line per decision file as choices are settled:

- \`${dateStr}-example-decision.md\` (replace with your first real decision file)

## Decision record format

Create \`decisions/YYYY-MM-DD-<slug>.md\` with these sections:

\`\`\`markdown
# Decision: <short plain title>

- **Date:** YYYY-MM-DD
- **Who decided:** <role, e.g. project owner / product lead / engineering lead>
- **Status:** active

## What was decided

State the choice plainly in two to five sentences.

## Why

Record the evidence, constraints, or trade-offs behind the choice.

## Options rejected

List the alternatives considered and why each was ruled out.

## Revisit trigger

Name the specific signal, date, or metric change that would warrant reopening this decision.
\`\`\`
`,
    },
    {
      path: "tasks/README.md",
      content: `# ${projectName}: Tasks

Plain markdown task list for open and completed work. Close a finished task by changing \`Status: open\` to \`Status: done\` instead of deleting it.

## Task format

\`\`\`markdown
### <Action title>

- Status: open
- Owner: <role, e.g. you / your colleague / the developer>
- Due: YYYY-MM-DD
- Source: <file path, decision, or client note>

Short description of what done looks like.
\`\`\`

## Open tasks

### Fill in overview.md with project scope and constraints

- Status: open
- Owner: you
- Due: ${dateStr}

Replace the starter prompts in \`overview.md\` with your real project goal, scope, and constraints so every AI session starts with accurate context.
`,
    },
    {
      path: "skills/README.md",
      content: `# ${projectName}: Project Skills

Put reusable AI instructions here using the open Agent Skills format (\`agentskills.io\`). Each skill lives in its own subfolder with a \`SKILL.md\` file so Claude Code, Codex, Cursor, and other compatible agents can read the same procedures.

## Skill folder shape

\`\`\`text
skills/
  <skill-name>/
    SKILL.md
    references/   (optional primary sources or checklists)
\`\`\`

Every \`SKILL.md\` starts with YAML frontmatter naming the skill and when to use it:

\`\`\`markdown
---
name: <skill-name>
description: When to load this skill and what outcome it produces.
---

# <Skill Title>

Step-by-step instructions and checks.
\`\`\`

## Install Alcoven's open MIT skills

Alcoven maintains 20 open-source MIT skills for product, design, pricing, research, and engineering workflows at \`https://alcoven.co/skills\`. Install any skill with one command:

\`\`\`sh
npx skills add alcoven/skills --skill product-coach
\`\`\`

Other popular skills in the pack:

- \`npx skills add alcoven/skills --skill decision-making\`
- \`npx skills add alcoven/skills --skill ux-designer\`
- \`npx skills add alcoven/skills --skill data-analyst\`
- \`npx skills add alcoven/skills --skill positioning\`
`,
    },
  ];
}

export function scaffoldProject({ dir = process.cwd(), name, force = false, date } = {}) {
  const targetDir = resolve(dir);

  if (existsSync(targetDir) && !statSync(targetDir).isDirectory()) {
    throw new Error(`Target path exists and is not a directory: ${targetDir}`);
  }

  mkdirSync(targetDir, { recursive: true });

  const projectName = deriveProjectName(targetDir, name);
  const files = buildFiles(projectName, date);
  const created = [];
  const overwritten = [];
  const skipped = [];

  for (const file of files) {
    const fullPath = join(targetDir, file.path);
    const alreadyExists = existsSync(fullPath);

    if (alreadyExists && !force) {
      skipped.push(file.path);
      continue;
    }

    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, file.content, "utf8");

    if (alreadyExists) {
      overwritten.push(file.path);
    } else {
      created.push(file.path);
    }
  }

  return {
    dir: targetDir,
    projectName,
    created,
    overwritten,
    skipped,
  };
}
