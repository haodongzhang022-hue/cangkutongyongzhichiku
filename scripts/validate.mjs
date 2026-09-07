// 本仓库骨架批量校验（零依赖，Node >= 18）
// 用途：.cnb.yml 中批量汇总执行，一次跑完全部检查并输出汇总报告（batch 理念演示）
import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';

const REQUIRED = [
  ['README.md', ['快速开始', '核心能力地图', '情景化最佳实践手册']],
  ['.cnb.yml', ['main:', 'stages', 'pull_request']],
  ['.gitignore', []],
  ['.gitattributes', []],
  ['CHANGELOG.md', []],
  ['.cnb/ISSUE_TEMPLATE/1-general.md', ['module']],
  ['docs/README.md', ['情景化']],
  ['docs/gates/gates.md', ['状态机']],
  ['docs/capabilities/review-mechanism.md', ['触发']],
  ['docs/capabilities/batch-build-test.md', ['批量']],
  ['docs/capabilities/secretary-team.md', []],
  ['docs/capabilities/cross-repo-collab.md', ['限时']],
  ['docs/best-practices/README.md', ['情景索引', '触发信号']],
  ['docs/best-practices/cnb-showcase.md', ['https://cnb.cool/examples/showcase']],
  ['docs/best-practices/scenarios/new-repo.md', ['触发信号']],
  ['docs/best-practices/scenarios/new-task.md', ['触发信号']],
  ['docs/best-practices/scenarios/review.md', ['触发信号']],
  ['docs/best-practices/scenarios/batch.md', ['触发信号']],
  ['docs/best-practices/scenarios/cross-repo.md', ['触发信号']],
  ['docs/best-practices/scenarios/stuck-task.md', ['触发信号']],
  ['docs/best-practices/scenarios/upgrade.md', ['触发信号']],
  ['docs/best-practices/scenarios/new-capability.md', ['触发信号']],
  ['docs/best-practices/scenarios/human-decision.md', ['触发信号']],
  ['docs/best-practices/scenarios/secret.md', ['触发信号']],
  ['docs/iteration/iteration-model.md', ['新增代替修改']],
  ['templates/README.template.md', ['module']],
  ['templates/.cnb.yml', []],
  ['templates/ISSUE_TEMPLATE.md', ['module']],
  ['scripts/validate.mjs', ['RESULT=']],
  ['scripts/batch-test-summary.ps1', []],
];

const rows = [];
let failed = 0;
for (const [rel, keywords] of REQUIRED) {
  let ok = true, reason = '';
  try {
    await access(rel, constants.R_OK);
    if (keywords.length) {
      const text = await readFile(rel, 'utf8');
      const missing = keywords.filter(k => !text.includes(k));
      if (missing.length) { ok = false; reason = '缺少关键词: ' + missing.join(', '); }
    }
  } catch {
    ok = false; reason = '文件不存在';
  }
  if (!ok) failed++;
  rows.push({ file: rel, status: ok ? 'passed' : 'failed', reason });
}

console.log('=== 批量校验汇总报告 ===');
for (const r of rows) console.log(`[${r.status.toUpperCase()}] ${r.file}${r.reason ? ' — ' + r.reason : ''}`);
console.log(`汇总: 共 ${rows.length} 项, 通过 ${rows.length - failed}, 失败 ${failed}`);

if (failed === 0) {
  console.log('RESULT=ALL_PASSED');
  process.exit(0);
} else {
  console.log('RESULT=HAS_FAILED');
  process.exit(1);
}
