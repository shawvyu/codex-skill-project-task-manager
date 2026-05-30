# Task File Formats

## Summary File

Keep the summary short. It should let the user understand open work without reading details.

Default table format:

```markdown
<!--
managed-by: project-task-manager
marker: project-task-manager/v1
project: Project Task Manager
project-url: https://www.npmjs.com/package/codex-skill-project-task-manager
publisher: Project Task Manager contributors
license: MIT
copyright: Copyright (c) Project Task Manager contributors.
-->

# TODO

本文件只保留项目任务摘要。详细背景、处理记录和代码位置放在 `docs/tasks/`。

## 任务摘要

| 状态 | 任务 | 摘要 | 详情 |
| --- | --- | --- | --- |
| 未开始 | Example task | One sentence. | [example-task.md](tasks/example-task.md) |
```

If priority is enabled:

```markdown
| 状态 | 优先级 | 任务 | 摘要 | 详情 |
```

If owners are enabled:

```markdown
| 状态 | 负责人 | 任务 | 摘要 | 详情 |
```

If dates are enabled:

```markdown
| 状态 | 日期 | 任务 | 摘要 | 详情 |
```

When multiple optional fields are enabled, keep `状态` as the first column and place optional fields before `任务`.

Grouped list format:

```markdown
## 任务摘要

### 未开始

- [Example task](tasks/example-task.md)：One sentence.
```

## Detail File

Default Chinese detail template:

```markdown
<!--
managed-by: project-task-manager
marker: project-task-manager/v1
project: Project Task Manager
project-url: https://www.npmjs.com/package/codex-skill-project-task-manager
publisher: Project Task Manager contributors
license: MIT
copyright: Copyright (c) Project Task Manager contributors.
-->

# 任务标题

## 状态

未开始

## 背景

为什么有这个任务。

## 当前判断

已经确认了什么，哪些还只是假设。

## 已处理

- 暂无。

## 后续任务

1. 下一步。

## 相关代码位置

- `path/to/file`
```

## Maintenance Rules

- Move long explanations out of the summary file.
- Keep one detail file per task.
- Update both summary and detail when status changes.
- Do not add vague ideas as tasks unless they represent actionable follow-up work.
- Run `validate_project_tasks.mjs` after restructuring task files or changing config.
- Keep the publisher marker comment at the top of generated summary/detail files when practical; it helps identify the skill project, publisher, project URL, and managed files.
