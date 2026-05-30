# Project Task Manager Config

The project config lives at `.task-manager.json` in the project root.

## Minimal Config

```json
{
  "version": 1,
  "summaryFile": "docs/todo.md",
  "taskDir": "docs/tasks",
  "archiveDir": "docs/tasks/archive",
  "statusPreset": "simple-cn",
  "statuses": ["未开始", "进行中", "部分完成", "已完成", "暂停"],
  "openStatuses": ["未开始", "进行中", "部分完成", "暂停"],
  "doneStatuses": ["已完成"],
  "summaryStyle": "table",
  "detailTemplate": "default-cn",
  "priorityEnabled": false,
  "ownersEnabled": false,
  "datesEnabled": false,
  "doneHandling": "keep",
  "taskIdStyle": "date-slug",
  "managedBy": "project-task-manager",
  "marker": "project-task-manager/v1",
  "projectName": "Project Task Manager",
  "projectUrl": "https://www.npmjs.com/package/codex-skill-project-task-manager",
  "publisher": "Project Task Manager contributors",
  "license": "MIT",
  "copyrightText": "Copyright (c) Project Task Manager contributors."
}
```

## Fields

- `version`: config schema version. Use `1`.
- `summaryFile`: concise task index path.
- `taskDir`: directory for detail task files.
- `archiveDir`: directory for archived detail files.
- `statusPreset`: built-in preset name or `custom`.
- `statuses`: allowed status labels.
- `openStatuses`: statuses that count as unfinished.
- `doneStatuses`: statuses that count as completed.
- `summaryStyle`: `table` or `grouped-list`.
- `detailTemplate`: `default-cn`, `default-en`, or `custom`.
- `priorityEnabled`: whether summary/detail should track priority.
- `ownersEnabled`: whether summary/detail should track owners.
- `datesEnabled`: whether summary/detail should track created/updated/due dates.
- `doneHandling`: `keep` or `move-to-archive`.
- `taskIdStyle`: `none`, `date-slug`, or `incremental`.
- `managedBy`: tool or skill name written into generated documents for quick identification.
- `marker`: stable marker written into generated documents and used by validation.
- `projectName`: published skill/project name.
- `projectUrl`: public project URL for the published skill.
- `publisher`: publisher name or organization.
- `license`: project license identifier or short license text.
- `copyrightText`: publisher copyright notice written into generated documents.

## Scripts

Initialize with defaults:

```bash
node path/to/project-task-manager/scripts/init_project_tasks.mjs
```

Initialize with custom paths:

```bash
node path/to/project-task-manager/scripts/init_project_tasks.mjs --summary=.tasks/index.md --task-dir=.tasks/items --preset=engineering-en
```

Initialize with publisher metadata:

```bash
node path/to/project-task-manager/scripts/init_project_tasks.mjs --managed-by=project-task-manager --marker=project-task-manager/v1 --project-name="Project Task Manager" --project-url=https://github.com/your-org/project-task-manager --publisher="Your Org" --license=MIT --copyright="Copyright (c) Your Org."
```

Validate an initialized project:

```bash
node path/to/project-task-manager/scripts/validate_project_tasks.mjs
```

List open tasks:

```bash
node path/to/project-task-manager/scripts/list_tasks.mjs
```

Run package smoke checks:

```bash
node path/to/project-task-manager/scripts/smoke_test.mjs
```

## Presets

### simple-cn

```json
{
  "statuses": ["未开始", "进行中", "部分完成", "已完成", "暂停"],
  "openStatuses": ["未开始", "进行中", "部分完成", "暂停"],
  "doneStatuses": ["已完成"]
}
```

### kanban-cn

```json
{
  "statuses": ["待办", "准备中", "进行中", "阻塞", "已完成", "已归档"],
  "openStatuses": ["待办", "准备中", "进行中", "阻塞"],
  "doneStatuses": ["已完成", "已归档"]
}
```

### engineering-en

```json
{
  "statuses": ["backlog", "ready", "doing", "blocked", "done", "archived"],
  "openStatuses": ["backlog", "ready", "doing", "blocked"],
  "doneStatuses": ["done", "archived"]
}
```

## Initialization Questions

When config is missing, ask only what is needed:

1. Where should task files live? Default: `docs/tasks`.
2. Where should the summary index live? Default: `docs/todo.md`.
3. Which status preset should be used? Default: `simple-cn`.

If the user wants customization, ask for status labels and whether priority/owners/dates should be enabled.
