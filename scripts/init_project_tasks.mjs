#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, '').split('=');
    return [key, rest.join('=') || 'true'];
  }),
);

const booleanArg = (name, defaultValue = false) => {
  if (!args.has(name)) return defaultValue;
  const value = String(args.get(name) || '').toLowerCase();
  return value === 'true' || value === '1' || value === 'yes' || value === 'y';
};

const summaryFile = args.get('summary') || 'docs/todo.md';
const taskDir = args.get('task-dir') || 'docs/tasks';
const archiveDir = args.get('archive-dir') || path.posix.join(taskDir.replaceAll('\\', '/'), 'archive');
const preset = args.get('preset') || 'simple-cn';
const summaryStyle = args.get('summary-style') || 'table';
const detailTemplate = args.get('detail-template') || 'default-cn';
const force = booleanArg('force', false);
const priorityEnabled = booleanArg('priority', false);
const ownersEnabled = booleanArg('owners', false);
const datesEnabled = booleanArg('dates', false);
const doneHandling = args.get('done-handling') || 'keep';
const taskIdStyle = args.get('task-id-style') || 'date-slug';
const managedBy = args.get('managed-by') || 'project-task-manager';
const marker = args.get('marker') || 'project-task-manager/v1';
const projectName = args.get('project-name') || 'Project Task Manager';
const projectUrl = args.get('project-url') || 'https://www.npmjs.com/package/codex-skill-project-task-manager';
const publisher = args.get('publisher') || 'Project Task Manager contributors';
const license = args.get('license') || 'MIT';
const copyrightText = args.get('copyright') || `Copyright (c) ${publisher}.`;

const presets = {
  'simple-cn': {
    statuses: ['未开始', '进行中', '部分完成', '已完成', '暂停'],
    openStatuses: ['未开始', '进行中', '部分完成', '暂停'],
    doneStatuses: ['已完成'],
  },
  'kanban-cn': {
    statuses: ['待办', '准备中', '进行中', '阻塞', '已完成', '已归档'],
    openStatuses: ['待办', '准备中', '进行中', '阻塞'],
    doneStatuses: ['已完成', '已归档'],
  },
  'engineering-en': {
    statuses: ['backlog', 'ready', 'doing', 'blocked', 'done', 'archived'],
    openStatuses: ['backlog', 'ready', 'doing', 'blocked'],
    doneStatuses: ['done', 'archived'],
  },
};

const selected = presets[preset] || presets['simple-cn'];
const config = {
  version: 1,
  summaryFile,
  taskDir,
  archiveDir,
  statusPreset: presets[preset] ? preset : 'simple-cn',
  ...selected,
  summaryStyle,
  detailTemplate,
  priorityEnabled,
  ownersEnabled,
  datesEnabled,
  doneHandling,
  taskIdStyle,
  managedBy,
  marker,
  projectName,
  projectUrl,
  publisher,
  license,
  copyrightText,
};

const markerComment = () =>
  `<!--\nmanaged-by: ${managedBy}\nmarker: ${marker}\nproject: ${projectName}\nproject-url: ${projectUrl}\npublisher: ${publisher}\nlicense: ${license}\ncopyright: ${copyrightText}\n-->`;

const tableColumns = () => {
  const columns = ['状态'];
  if (priorityEnabled) columns.push('优先级');
  if (ownersEnabled) columns.push('负责人');
  if (datesEnabled) columns.push('日期');
  columns.push('任务', '摘要', '详情');
  return columns;
};

const summaryBody = () => {
  if (summaryStyle === 'grouped-list') {
    const groups = [...new Set([...selected.openStatuses, ...selected.doneStatuses])];
    return groups.map((status) => `### ${status}\n\n- 暂无任务。`).join('\n\n');
  }

  const columns = tableColumns();
  return `| ${columns.join(' | ')} |\n| ${columns.map(() => '---').join(' | ')} |`;
};

const summaryContent = `${markerComment()}

# TODO

本文件只保留项目任务摘要。详细背景、处理记录和代码位置放在 \`${taskDir}\`。

## 任务摘要

${summaryBody()}

## 维护约定

- 用户问“还有什么任务没做”“任务清单”“项目代办”时，优先汇总本文件。
- 新增任务时，在 \`${taskDir}\` 建详细文件，并在上方摘要区追加一行或一条。
- 完成或推进任务时，同步更新摘要状态和对应详情文件。
`;

const writeFile = (filePath, content, { allowOverwrite = false } = {}) => {
  const absolute = path.resolve(root, filePath);
  if (fs.existsSync(absolute) && !allowOverwrite) return false;
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, content, 'utf8');
  return true;
};

fs.mkdirSync(path.resolve(root, taskDir), { recursive: true });
fs.mkdirSync(path.resolve(root, archiveDir), { recursive: true });

const configExisted = fs.existsSync(path.resolve(root, '.task-manager.json'));
const wroteConfig = writeFile('.task-manager.json', `${JSON.stringify(config, null, 2)}\n`, { allowOverwrite: force });
const wroteSummary = writeFile(
  summaryFile,
  summaryContent,
  { allowOverwrite: false },
);

if (configExisted && !force) {
  console.log('Project task tracking is already initialized: .task-manager.json exists. Use --force=true to overwrite config.');
} else if (wroteConfig) {
  console.log('Wrote .task-manager.json');
}
console.log(wroteSummary ? `Wrote ${summaryFile}` : `Summary file already exists: ${summaryFile}`);
console.log(`Project task tracking ready: ${summaryFile} -> ${taskDir}`);
