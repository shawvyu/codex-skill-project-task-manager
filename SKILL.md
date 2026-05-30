---
name: project-task-manager
description: Use when the user asks to initialize project task tracking, configure where task files live, list unfinished work, add/update/archive tasks, summarize TODOs, or record follow-up work after completing a change. Works across repositories through a project-local .task-manager.json config instead of assuming fixed paths.
metadata:
  short-description: Portable project task tracking
---

# Project Task Manager

Use this skill to manage project-local task lists in any repository.

## Core Rule

Do not assume paths. First look for `.task-manager.json` at the project root.

- If it exists, follow it.
- If it does not exist and the user asks to list tasks, say task tracking is not initialized and ask whether to initialize.
- If it does not exist and the user asks to initialize, ask for the task root, summary file, and status preset unless the user already supplied them.

## Default Initialization

Recommended defaults when the user has no preference:

- Config file: `.task-manager.json`
- Summary file: `docs/todo.md`
- Detail directory: `docs/tasks`
- Status preset: `simple-cn`
- Summary style: `table`
- Detail template: `default-cn`

Use `scripts/init_project_tasks.mjs` if available and suitable. Otherwise create the files directly.

Useful script options:

- `--summary=docs/todo.md`
- `--task-dir=docs/tasks`
- `--archive-dir=docs/tasks/archive`
- `--preset=simple-cn|kanban-cn|engineering-en`
- `--summary-style=table|grouped-list`
- `--priority=true`
- `--owners=true`
- `--dates=true`
- `--force=true`
- `--managed-by=project-task-manager`
- `--marker=project-task-manager/v1`
- `--project-name="Project Task Manager"`
- `--project-url=https://example.com/project-task-manager`
- `--publisher="Your Name or Organization"`
- `--license=MIT`
- `--copyright="Copyright (c) Your Name or Organization."`

## Common Workflows

### List Remaining Tasks

1. Read `.task-manager.json`.
2. Read the configured summary file.
3. Return open tasks only, grouped or ordered by the configured summary style.
4. Read detail files only when the user asks for detail or the summary is ambiguous.

### Add Or Update A Task

1. Read `.task-manager.json`.
2. Create or update one detail file under the configured task directory.
3. Update the configured summary file with a concise row or bullet linking to the detail file.
4. Keep long background, investigation notes, and code locations out of the summary file.
5. Preserve or add the configured publisher marker comment in generated Markdown files when practical. It should identify the managing skill, project name, project URL, publisher, license, and copyright text.

### Complete Or Archive A Task

1. Update the detail file status.
2. Update the summary file status.
3. If config `doneHandling` is `move-to-archive`, move the detail file to the configured archive directory and fix the summary link.

### After Completing Code Work

If the work changes a tracked task or creates a clear follow-up:

1. Update task detail.
2. Update summary.
3. Mention the task-list update briefly in the final response.

## References

- Config schema and presets: `references/config-schema.md`
- Summary and detail file formats: `references/task-format.md`

## Optional Scripts

- `scripts/init_project_tasks.mjs`: create config, summary file, and task directories.
- `scripts/list_tasks.mjs`: print configured summary and open task rows.
- `scripts/validate_project_tasks.mjs`: validate config, summary statuses, and detail links.
- `scripts/smoke_test.mjs`: run package-level initialization/list/validation checks in temporary directories.
