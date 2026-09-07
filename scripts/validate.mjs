// 本仓库骨架结构校验（零依赖，Node >= 18）——结构层面：文件存在 + 关键字段
// CLI: node scripts/validate.mjs  ； 也可被 scripts/verify.mjs import 复用
import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { pathToFileURL } from 'node:url';

const REQUIRED = [
  ['README.md', ['快速开始', '核心能力地图', '情景化最佳实践手册', '功能索引']],
  ['.cnb.yml', ['main:', 'stages', 'pull_request', 'jobs']],
  ['image/Dockerfile', ['FROM node:', 'pnpm']],
  ['image/README.md', ['base-node', 'Dockerfile', 'docker.cnb.cool']],
  ['.gitignore', []],
  ['.gitattributes', []],
  ['CHANGELOG.md', []],
  ['.cnb/ISSUE_TEMPLATE/1-general.md', ['module']],
  ['docs/README.md', ['情景化', '功能索引']],
  ['docs/function-index.md', ['功能索引', '验证', '触发']],
  ['docs/gates/gates.md', ['状态机']],
  ['docs/capabilities/review-mechanism.md', ['触发']],
  ['docs/capabilities/batch-build-test.md', ['批量']],
  ['docs/capabilities/secretary-team.md', []],
  ['docs/capabilities/cross-repo-collab.md', ['限时']],
  ['docs/capabilities/local-cloud-build-split.md', ['runner', '分流', 'namespace']],
  ['docs/capabilities/bridgehead-inherit.md', ['depends_on', 'cnb-kit', '调用链']],
  ['package.json', ['bin', 'cnb-kit']],
  ['bin/cnb-kit.mjs', ['trigger', 'validate', 'verify', 'spawn']],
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
  ['templates/.cnb.yml', ['local-cloud-build-split']],
  ['templates/ISSUE_TEMPLATE.md', ['module']],
  ['registry/function-index.json', ['functions', 'verify']],
  ['registry/triggers.json', ['rules', 'verify']],
  ['scripts/trigger-match.mjs', ['matchRules']],
  ['scripts/verify.mjs', ['check']],
  ['scripts/validate.mjs', ['RESULT=']],
  ['scripts/batch-test-summary.ps1', []],
];

export async function runValidate() {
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
  return { rows, total: rows.length, passed: rows.length - failed, failed };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const r = await runValidate();
  console.log('=== 结构校验汇总报告 ===');
  for (const row of r.rows) console.log(`[${row.status.toUpperCase()}] ${row.file}${row.reason ? ' — ' + row.reason : ''}`);
  console.log(`汇总: 共 ${r.total} 项, 通过 ${r.passed}, 失败 ${r.failed}`);
  if (r.failed === 0) { console.log('RESULT=ALL_PASSED'); process.exit(0); }
  else { console.log('RESULT=HAS_FAILED'); process.exit(1); }
}
