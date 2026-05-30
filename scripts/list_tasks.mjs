#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const configPath = path.resolve(root, '.task-manager.json');

if (!fs.existsSync(configPath)) {
  console.error('Task tracking is not initialized: .task-manager.json not found.');
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const summaryPath = path.resolve(root, config.summaryFile || 'docs/todo.md');

if (!fs.existsSync(summaryPath)) {
  console.error(`Summary file not found: ${config.summaryFile}`);
  process.exit(1);
}

const content = fs.readFileSync(summaryPath, 'utf8');
const openStatuses = new Set(config.openStatuses || []);
const lines = content.split(/\r?\n/);
const tableRows = lines.filter((line) => {
  if (!line.startsWith('|')) return false;
  if (line.includes('---')) return false;
  const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
  return cells.length >= 4 && cells[0] !== '状态' && openStatuses.has(cells[0]);
});

const groupedRows = [];
let currentStatus = null;
for (const line of lines) {
  if (line.startsWith('## ')) {
    currentStatus = null;
    continue;
  }

  const heading = line.match(/^###\s+(.+?)\s*$/);
  if (heading) {
    currentStatus = heading[1];
    continue;
  }

  if (!currentStatus || !openStatuses.has(currentStatus)) continue;
  if (!line.trim().startsWith('- ')) continue;
  if (line.includes('暂无任务')) continue;
  groupedRows.push(`${currentStatus}: ${line.trim()}`);
}

const taskRows = [...tableRows, ...groupedRows];

if (taskRows.length === 0) {
  console.log('No open tasks found in summary.');
} else {
  console.log(taskRows.join('\n'));
}
