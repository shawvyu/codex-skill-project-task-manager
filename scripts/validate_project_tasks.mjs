#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const configPath = path.resolve(root, '.task-manager.json');
const errors = [];
const warnings = [];

const readJson = (filePath) => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    errors.push(`Invalid JSON: ${path.relative(root, filePath)} (${error.message})`);
    return null;
  }
};

const isString = (value) => typeof value === 'string' && value.trim().length > 0;
const isArrayOfStrings = (value) => Array.isArray(value) && value.every(isString);

if (!fs.existsSync(configPath)) {
  errors.push('Missing .task-manager.json');
} else {
  const config = readJson(configPath);
  if (config) {
    if (config.version !== 1) errors.push('Config field "version" must be 1');
    if (!isString(config.summaryFile)) errors.push('Config field "summaryFile" is required');
    if (!isString(config.taskDir)) errors.push('Config field "taskDir" is required');
    if (!isString(config.archiveDir)) warnings.push('Config field "archiveDir" is recommended');
    if (!isArrayOfStrings(config.statuses)) errors.push('Config field "statuses" must be a string array');
    if (!isArrayOfStrings(config.openStatuses)) errors.push('Config field "openStatuses" must be a string array');
    if (!isArrayOfStrings(config.doneStatuses)) errors.push('Config field "doneStatuses" must be a string array');
    if (config.managedBy !== undefined && !isString(config.managedBy)) errors.push('Config field "managedBy" must be a string when set');
    if (config.marker !== undefined && !isString(config.marker)) errors.push('Config field "marker" must be a string when set');
    if (config.projectName !== undefined && !isString(config.projectName)) errors.push('Config field "projectName" must be a string when set');
    if (config.projectUrl !== undefined && !isString(config.projectUrl)) errors.push('Config field "projectUrl" must be a string when set');
    if (config.publisher !== undefined && !isString(config.publisher)) errors.push('Config field "publisher" must be a string when set');
    if (config.license !== undefined && !isString(config.license)) errors.push('Config field "license" must be a string when set');
    if (config.copyrightText !== undefined && !isString(config.copyrightText)) errors.push('Config field "copyrightText" must be a string when set');
    if (String(config.projectUrl || '').includes('TODO')) warnings.push('Config field "projectUrl" still contains TODO placeholder');
    if (String(config.publisher || '').includes('TODO')) warnings.push('Config field "publisher" still contains TODO placeholder');
    if (String(config.license || '').includes('TODO')) warnings.push('Config field "license" still contains TODO placeholder');

    const statuses = new Set(config.statuses || []);
    for (const status of config.openStatuses || []) {
      if (!statuses.has(status)) errors.push(`openStatuses contains value not in statuses: ${status}`);
    }
    for (const status of config.doneStatuses || []) {
      if (!statuses.has(status)) errors.push(`doneStatuses contains value not in statuses: ${status}`);
    }

    const summaryPath = path.resolve(root, config.summaryFile || '');
    const taskDir = path.resolve(root, config.taskDir || '');
    if (!fs.existsSync(summaryPath)) {
      errors.push(`Summary file does not exist: ${config.summaryFile}`);
    }
    if (!fs.existsSync(taskDir) || !fs.statSync(taskDir).isDirectory()) {
      errors.push(`Task directory does not exist: ${config.taskDir}`);
    }

    if (fs.existsSync(summaryPath)) {
      const summary = fs.readFileSync(summaryPath, 'utf8');
      if (config.marker && !summary.includes(String(config.marker))) {
        warnings.push(`Summary file does not contain configured marker: ${config.marker}`);
      }
      if (config.projectUrl && !String(config.projectUrl).includes('TODO') && !summary.includes(String(config.projectUrl))) {
        warnings.push(`Summary file does not contain configured projectUrl: ${config.projectUrl}`);
      }
      const linkPattern = /\]\(([^)]+\.md)\)/g;
      const invalidStatuses = [];
      const missingLinks = [];
      const lines = summary.split(/\r?\n/);
      let inTaskSummary = false;

      for (const line of lines) {
        if (line.startsWith('## ')) {
          inTaskSummary = line.trim() === '## 任务摘要';
          continue;
        }

        if (line.startsWith('|') && !line.includes('---')) {
          const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
          if (cells.length >= 4 && cells[0] !== '状态' && !statuses.has(cells[0])) {
            invalidStatuses.push(cells[0]);
          }
          continue;
        }

        if (inTaskSummary) {
          const groupedStatus = line.match(/^###\s+(.+?)\s*$/)?.[1];
          if (groupedStatus && !statuses.has(groupedStatus)) {
            invalidStatuses.push(groupedStatus);
          }
        }
      }

      for (const match of summary.matchAll(linkPattern)) {
        const target = match[1];
        if (/^(https?:)?\/\//.test(target)) continue;
        const targetPath = path.resolve(path.dirname(summaryPath), target);
        if (!fs.existsSync(targetPath)) missingLinks.push(target);
      }

      for (const status of [...new Set(invalidStatuses)]) {
        errors.push(`Summary contains status not declared in config: ${status}`);
      }
      for (const link of [...new Set(missingLinks)]) {
        errors.push(`Summary links to missing detail file: ${link}`);
      }
    }
  }
}

for (const warning of warnings) console.warn(`WARN: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);

if (errors.length > 0) {
  console.error(`Task manager validation failed: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}

console.log(`Task manager validation passed${warnings.length ? ` with ${warnings.length} warning(s)` : ''}.`);
