#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'project-task-manager-smoke-'));
const groupedTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'project-task-manager-smoke-grouped-'));

const run = (script, args = []) => {
  execFileSync(process.execPath, [path.join(root, 'scripts', script), ...args], {
    cwd: tmpRoot,
    stdio: 'pipe',
    encoding: 'utf8',
  });
};

try {
  run('init_project_tasks.mjs', [
    '--project-name=Smoke Test',
    '--project-url=https://example.com/project-task-manager-smoke',
    '--publisher=Project Task Manager contributors',
    '--priority=true',
    '--owners=true',
    '--dates=true',
  ]);
  run('validate_project_tasks.mjs');
  run('list_tasks.mjs');

  const summary = fs.readFileSync(path.join(tmpRoot, 'docs', 'todo.md'), 'utf8');
  for (const column of ['状态', '优先级', '负责人', '日期', '任务', '摘要', '详情']) {
    if (!summary.includes(column)) {
      throw new Error(`Smoke summary is missing expected column: ${column}`);
    }
  }

  execFileSync(process.execPath, [
    path.join(root, 'scripts', 'init_project_tasks.mjs'),
    '--summary-style=grouped-list',
    '--preset=engineering-en',
  ], {
    cwd: groupedTmp,
    stdio: 'pipe',
    encoding: 'utf8',
  });
  execFileSync(process.execPath, [path.join(root, 'scripts', 'validate_project_tasks.mjs')], {
    cwd: groupedTmp,
    stdio: 'pipe',
    encoding: 'utf8',
  });

  const groupedSummary = fs.readFileSync(path.join(groupedTmp, 'docs', 'todo.md'), 'utf8');
  if (!groupedSummary.includes('### backlog') || !groupedSummary.includes('### done')) {
    throw new Error('Grouped summary did not include expected status headings.');
  }

  fs.mkdirSync(path.join(groupedTmp, 'docs', 'tasks'), { recursive: true });
  fs.writeFileSync(path.join(groupedTmp, 'docs', 'tasks', 'example.md'), '# Example\n', 'utf8');
  fs.writeFileSync(
    path.join(groupedTmp, 'docs', 'todo.md'),
    groupedSummary.replace('- 暂无任务。', '- [Example](tasks/example.md): One sentence.'),
    'utf8',
  );
  const groupedListOutput = execFileSync(process.execPath, [path.join(root, 'scripts', 'list_tasks.mjs')], {
    cwd: groupedTmp,
    stdio: 'pipe',
    encoding: 'utf8',
  });
  if (!groupedListOutput.includes('backlog: - [Example](tasks/example.md): One sentence.')) {
    throw new Error('Grouped list output did not include the open example task.');
  }

  console.log('Project Task Manager smoke test passed.');
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
  fs.rmSync(groupedTmp, { recursive: true, force: true });
}
