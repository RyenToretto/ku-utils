#!/usr/bin/env node

/**
 * 台账清理巡检：列出可删的 {owner}{seq}-{slug}.md（全收口 + 不在活跃板）。
 * 开账默认不要求「满 N 天」；可用 --days 做更严巡检。
 *
 * 用法（仓根）：
 *   node scripts/check-task-ledger-cleanup.mjs
 *   node scripts/check-task-ledger-cleanup.mjs --app ka-admin
 *   node scripts/check-task-ledger-cleanup.mjs --owner koujianfeng
 *   node scripts/check-task-ledger-cleanup.mjs --days 30
 *   node scripts/check-task-ledger-cleanup.mjs --include-pxx   # 用户明确清档时才开
 *   node scripts/check-task-ledger-cleanup.mjs --apply        # 真正删除；请先蒸馏个人备忘
 *
 * npm：pnpm taskledger:cleanup -- --app ka-admin --owner koujianfeng
 *
 * Agent 须先按 `.cursor/skills/task-ledger-archive` 蒸馏长期约定到
 * `{owner}.md`（各 app 的 docs/task/；禁止已归档索引/已用最大序号），再 --apply。
 */

import { existsSync, readFileSync, readdirSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const APPS_DIR = resolve(repoRoot, 'apps');

/** 本仓暂无强制续作主题文件；业务仓可在此登记 */
const FORCED_THEME_FILES = new Set([]);

const OWNER_LEDGER = /^([a-z][a-z0-9]*)\d+-.+\.md$/;
const OWNER_MEMO = /^([a-z][a-z0-9]*)\.md$/;
/** 表格行内出现未完成态即可（兼容 3/4 列表格） */
const OPEN_STATUS_ROW = /^\|[^\n]*(⭕️|⚠️|⛔️)/m;

function parseArgs(argv) {
  const args = {
    owner: null,
    days: 0,
    apply: false,
    app: null,
    includePxx: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--owner') args.owner = argv[++i];
    else if (a === '--days') args.days = Number(argv[++i]);
    else if (a === '--app') args.app = argv[++i];
    else if (a === '--apply') args.apply = true;
    else if (a === '--include-pxx') args.includePxx = true;
  }
  if (!Number.isFinite(args.days) || args.days < 0) {
    throw new Error('--days 必须是非负数字（开账默认 0）');
  }
  return args;
}

function listAppTaskDirs(appFilter) {
  const names = readdirSync(APPS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !appFilter || name === appFilter);

  const dirs = [];
  for (const name of names) {
    const taskDir = resolve(APPS_DIR, name, 'docs/task');
    if (existsSync(taskDir)) dirs.push({ app: name, taskDir });
  }
  if (appFilter && dirs.length === 0) {
    throw new Error(`未找到 apps/${appFilter}/docs/task`);
  }
  return dirs;
}

/** 兼容 ### / #### 活跃子节 */
function activeBoardFiles(taskMd) {
  const files = new Set();
  const tableBlocks = taskMd.matchAll(/#{2,4}\s*(⭕️|⚠️|⛔️)[^\n]*\n+(?:\|[^\n]+\n)+/g);
  for (const match of tableBlocks) {
    for (const file of match[0].matchAll(/\]\(\.\/([^)]+\.md)\)/g)) {
      files.add(file[1]);
    }
  }
  return files;
}

function lastCommitAgeDays(filePath) {
  const result = spawnSync('git', ['log', '-1', '--format=%ct', '--', filePath], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  const ts = (result.stdout || '').trim();
  if (!ts) return null;
  return Math.floor((Date.now() / 1000 - Number(ts)) / 86400);
}

function hasOpenStatus(text) {
  if ((text.match(new RegExp(OPEN_STATUS_ROW.source, 'gm')) ?? []).length) return true;
  if (/^- \[ \]/.test(text) || /\n- \[ \]/.test(text)) return true;
  return false;
}

function analyzeApp({ app, taskDir }, { owner, days, includePxx }) {
  const taskIndexPath = resolve(taskDir, 'TASK.md');
  if (!existsSync(taskIndexPath)) {
    return { app, taskDir, taskIndexPath, rows: [] };
  }

  const taskMd = readFileSync(taskIndexPath, 'utf8');
  const active = activeBoardFiles(taskMd);
  const rows = [];

  for (const name of readdirSync(taskDir).sort()) {
    if (!name.endsWith('.md') || name === 'TASK.md') continue;
    if (name === '_pxx.md') {
      rows.push({ name, action: 'KEEP', reasons: ['Pxx备忘'], app });
      continue;
    }
    if (OWNER_MEMO.test(name) && !OWNER_LEDGER.test(name)) {
      rows.push({
        name,
        action: 'KEEP',
        reasons: ['个人备忘'],
        app,
        owner: name.slice(0, -3),
      });
      continue;
    }
    if (/^P\d/.test(name)) {
      if (!includePxx) {
        rows.push({ name, action: 'KEEP', reasons: ['历史Pxx（需 --include-pxx）'], app });
        continue;
      }
      const abs = resolve(taskDir, name);
      const text = readFileSync(abs, 'utf8');
      const reasons = [];
      if (hasOpenStatus(text)) reasons.push('未完成状态');
      if (active.has(name) || taskMd.includes(name)) reasons.push('仍在TASK引用');
      const age = lastCommitAgeDays(abs);
      if (days > 0) {
        if (age == null) reasons.push('无git提交记录');
        else if (age < days) reasons.push(`距上次提交${age}天(<${days})`);
      }
      const canDelete =
        !hasOpenStatus(text) &&
        !active.has(name) &&
        !taskMd.includes(`](./${name})`) &&
        (days === 0 || (age != null && age >= days));
      rows.push({
        name,
        app,
        age,
        action: canDelete ? 'DELETE' : 'KEEP',
        reasons: canDelete
          ? [`可删Pxx：全收口+不在活跃板${days > 0 ? `+≥${days}天` : ''}`]
          : reasons.length
            ? reasons
            : ['保留'],
        abs,
      });
      continue;
    }
    const ownerMatch = name.match(OWNER_LEDGER);
    if (!ownerMatch) {
      rows.push({ name, action: 'KEEP', reasons: ['非标准owner台账文件名'], app });
      continue;
    }
    if (owner && ownerMatch[1] !== owner) continue;

    const abs = resolve(taskDir, name);
    const text = readFileSync(abs, 'utf8');
    const reasons = [];
    const open = hasOpenStatus(text);
    if (open) reasons.push('未完成状态');
    if (active.has(name)) reasons.push('仍在TASK活跃看板');
    if (FORCED_THEME_FILES.has(name)) reasons.push('主题续作强制表保留');
    const age = lastCommitAgeDays(abs);
    if (days > 0) {
      if (age == null) reasons.push('无git提交记录');
      else if (age < days) reasons.push(`距上次提交${age}天(<${days})`);
    }

    const canDelete =
      !open &&
      !active.has(name) &&
      !FORCED_THEME_FILES.has(name) &&
      (days === 0 || (age != null && age >= days));

    rows.push({
      name,
      app,
      owner: ownerMatch[1],
      age,
      action: canDelete ? 'DELETE' : 'KEEP',
      reasons: canDelete
        ? [`可删：全收口+不在活跃板${days > 0 ? `+≥${days}天` : ''}（删前请蒸馏个人备忘）`]
        : reasons,
      abs,
    });
  }

  return { app, taskDir, taskIndexPath, rows };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const appDirs = listAppTaskDirs(args.app);
  const allRows = [];

  for (const dir of appDirs) {
    const result = analyzeApp(dir, args);
    allRows.push(...result.rows);
  }

  const deletable = allRows.filter((r) => r.action === 'DELETE');
  const scope = [
    args.app ? `app=${args.app}` : 'apps/*',
    args.owner ? `owner=${args.owner}` : '全员',
    args.days > 0 ? `龄期≥${args.days}天` : '开账即清（days=0）',
    args.includePxx ? '含Pxx' : '不含Pxx',
  ].join('，');

  process.stdout.write(
    `taskledger cleanup（${scope}）：候选 ${deletable.length} / 扫描 ${allRows.length}\n`,
  );
  process.stdout.write(
    '提示：--apply 前请蒸馏长期约定到各 app docs/task 下的 {owner}.md（禁止已归档索引/已用最大序号）。\n',
  );

  const printable = args.owner
    ? allRows.filter((r) => r.owner === args.owner || r.action === 'DELETE')
    : deletable;

  for (const row of printable) {
    if (!args.owner && row.action === 'KEEP') continue;
    process.stdout.write(
      `- [${row.action}] ${row.app}/${row.name}${row.age != null ? ` age=${row.age}d` : ''} ${row.reasons.join('；')}\n`,
    );
  }

  if (args.apply) {
    for (const row of deletable) {
      unlinkSync(row.abs);
      process.stdout.write(`deleted ${row.app}/${row.name}\n`);
    }
    if (deletable.length) {
      const touched = [
        ...new Set(deletable.map((r) => `${r.app}/docs/task/TASK.md`)),
      ];
      process.stdout.write(
        `请同步编辑：${touched.join('、')}（去掉对已删文件的链接）；并确认个人备忘已更新。\n`,
      );
    }
  }

  if (deletable.length === 0) {
    process.stdout.write('台账清理：无可删项。\n');
  }

  process.exitCode = 0;
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 2;
}
