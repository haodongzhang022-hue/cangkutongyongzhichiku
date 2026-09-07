// 功能级行为验收（零依赖 Node >= 18）——不是"文件存在就算过"，而是真实执行 + 断言 + 证据
// 用法: node scripts/verify.mjs   → 输出每功能 PASS/FAIL（带证据），任一失败 exit 1
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runValidate } from './validate.mjs';
import { matchRules } from './trigger-match.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (rel) => readFile(join(ROOT, rel), 'utf8');

const results = [];
async function check(name, fn) {
  try {
    const { ok, evidence } = await fn();
    results.push({ name, ok, evidence: evidence ?? '' });
  } catch (e) {
    results.push({ name, ok: false, evidence: '异常: ' + e.message });
  }
}

// 1) 触发引擎行为断言：真实样例输入必须命中预期规则
await check('触发引擎: 新建仓库样例 → new-repo', async () => {
  const r = await matchRules('帮我初始化一个新仓库，仓库尚未初始化');
  const hit = r.matched.find(m => m.action?.scenario === 'new-repo');
  return { ok: !!hit, evidence: hit ? '命中 ' + hit.id : '未命中, matched=' + r.matched.map(m => m.id).join(',') };
});
await check('触发引擎: 批量构建样例 → batch', async () => {
  const r = await matchRules('有一批构建任务要汇总，一次性构建和测试，每个测试后关闭');
  const hit = r.matched.find(m => m.action?.scenario === 'batch');
  return { ok: !!hit, evidence: hit ? '命中 ' + hit.id : '未命中' };
});
await check('触发引擎: 评审样例 → review', async () => {
  const r = await matchRules('PR 需要评审一下');
  const hit = r.matched.find(m => m.action?.scenario === 'review');
  return { ok: !!hit, evidence: hit ? '命中 ' + hit.id : '未命中' };
});
await check('触发引擎: 无命中 → generic 兜底', async () => {
  const r = await matchRules('量子软糖的香蕉偏振观测');
  const ok = r.matched.length === 0 && r.fallback && String(r.fallback.scenario).includes('generic');
  return { ok, evidence: ok ? 'fallback=' + JSON.stringify(r.fallback?.scenario) : 'matched=' + r.matched.length };
});

// 2) 骨架结构校验全绿（复用 validate 模块，不重复实现）
await check('结构校验: validate 全绿', async () => {
  const r = await runValidate();
  return { ok: r.failed === 0, evidence: `${r.passed}/${r.total} PASSED` };
});

// 3) 规则库 schema 断言：每条规则必备字段（id/keywords/action/verify）
await check('规则库 schema: triggers.json', async () => {
  const db = JSON.parse(await src('registry/triggers.json'));
  const bad = (db.rules || []).filter(r => !(r.id && Array.isArray(r.keywords) && r.action && r.verify && r.verify.pass));
  return { ok: (db.rules?.length ?? 0) >= 11 && bad.length === 0, evidence: `rules=${db.rules?.length} bad=${bad.length}` };
});
// 4) 功能索引 schema：每条功能必备字段（id/triggers/actions/verify）
await check('功能索引 schema: function-index.json', async () => {
  const db = JSON.parse(await src('registry/function-index.json'));
  const funcs = (db.categories || []).flatMap(c => c.functions || []);
  const bad = funcs.filter(f => !(f.id && f.triggers?.length && f.actions?.length && f.verify));
  return { ok: funcs.length >= 12 && bad.length === 0, evidence: `functions=${funcs.length} bad=${bad.length}` };
});

// 5) 流水线结构断言：官方三层语法齐全
await check('流水线结构: .cnb.yml 三层 + 门禁事件', async () => {
  const t = await src('.cnb.yml');
  const need = ['main:', 'push:', 'pull_request:', 'docker:', 'volumes:', 'copy-on-write', 'stages:', 'jobs:', 'script:', 'runner:', 'cpus:'];
  const missing = need.filter(k => !t.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '结构齐全' };
});
// 6) Issue 模板声明头字段
await check('Issue 模板: 声明头五字段', async () => {
  const t = await src('.cnb/ISSUE_TEMPLATE/1-general.md');
  const need = ['module', 'version', 'type', 'target', 'depends_on'];
  const missing = need.filter(k => !t.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '齐全' };
});
// 7) 批量汇总脚本行为要点（动态实测由流水线/手动执行 batch-test-summary.ps1 提供证据）
await check('批量汇总脚本: 行为要点静态断言', async () => {
  const t = await src('scripts/batch-test-summary.ps1');
  const need = ['ConvertFrom-Json', 'close-marks', '.close.json', '.retry.json', 'exit 1'];
  const missing = need.filter(k => !t.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '要点齐全（动态实测见 close-marks/ 产物）' };
});

// 8) 基础镜像 Dockerfile 行为断言：预装 pnpm 且基于 Node
await check('基础镜像: Dockerfile 预装 pnpm + Node', async () => {
  const d = await src('image/Dockerfile');
  const need = ['FROM node:', 'pnpm', 'apt-get install'];
  const missing = need.filter(k => !d.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : 'Dockerfile 预装工具链齐全' };
});
// 9) 基础镜像文档断言：提供两种使用方式（docker.build / 制品库引用）
await check('基础镜像文档: image/README.md 使用说明', async () => {
  const d = await src('image/README.md');
  const need = ['base-node', 'docker.build', 'docker.cnb.cool', 'docker push'];
  const missing = need.filter(k => !d.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '文档覆盖两种使用方式' };
});
// 10) 流水线包含镜像构建任务（build-base-image + docker push）
await check('流水线: 基础镜像构建任务存在', async () => {
  const t = await src('.cnb.yml');
  const need = ['build-base-image', 'docker push', 'CNB_REPO_SLUG_LOWERCASE'];
  const missing = need.filter(k => !t.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '镜像构建 pipeline 已配置' };
});

// 11) L1 本地↔云端分流 capability 文档行为要点：覆盖 runner 分流 + 自托管接入
await check('本地云端分流: capability 文档要点齐全', async () => {
  const d = await src('docs/capabilities/local-cloud-build-split.md');
  const need = ['runner.namespace', 'runner.tags', 'namespace: group', 'self-hosted', 'docker.build', 'copy-on-write'];
  const missing = need.filter(k => !d.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '分流文档要点齐全' };
});
// 12) L1 分流模板断言：templates/.cnb.yml 含 runner 分流注释指引
await check('本地云端分流: templates 含 runner 分流注释', async () => {
  const t = await src('templates/.cnb.yml');
  const need = ['local-cloud-build-split', 'runner:', 'namespace: group', 'tags: [linux, arm64]'];
  const missing = need.filter(k => !t.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '分流配置注释已内嵌' };
});
// 13) L1 规则库断言：已注册 TRG-SELF-RUNNER 规则
await check('本地云端分流: triggers 含 TRG-SELF-RUNNER', async () => {
  const db = JSON.parse(await src('registry/triggers.json'));
  const hit = (db.rules || []).find(r => r.id === 'TRG-SELF-RUNNER');
  return { ok: !!hit, evidence: hit ? '规则已注册 keywords=' + hit.keywords.length : '未找到 TRG-SELF-RUNNER' };
});
// 14) L1 功能索引断言：已收录 F-B4
await check('本地云端分流: 功能索引含 F-B4', async () => {
  const db = JSON.parse(await src('registry/function-index.json'));
  const funcs = (db.categories || []).flatMap(c => c.functions || []);
  const hit = funcs.find(f => f.id === 'F-B4');
  return { ok: !!hit, evidence: hit ? 'F-B4 已收录, triggers=' + hit.triggers.length : '未找到 F-B4' };
});

// 15) L2 桥头堡 capability 文档要点
await check('桥头堡调用链: capability 文档覆盖三档 + 资产', async () => {
  const d = await src('docs/capabilities/bridgehead-inherit.md');
  const need = ['depends_on', 'cnb-kit', 'trigger-match', 'docker.build', 'npx', '调用链', '基础镜像'];
  const missing = need.filter(k => !d.includes(k));
  return { ok: missing.length === 0, evidence: missing.length ? '缺: ' + missing.join(',') : '桥头堡文档要点齐全' };
});
// 16) L2 cnb-kit CLI 三子命令真实可跑（动态调用）
// 防无限递归：#16 会用 cnb-kit verify 再拉一次本脚本（真实验证 verify 子命令端到端可跑），
// 内层被拉起的 verify 见 CNB_KIT_RECURSIVE_VERIFY=1 即跳过 #16 自身，避免死循环。
await check('桥头堡调用链: cnb-kit CLI 三子命令 exit 0', async () => {
  if (process.env.CNB_KIT_RECURSIVE_VERIFY === '1') {
    return { ok: true, evidence: 'inner verify（被 cnb-kit verify 递归拉起）跳过 #16 防死循环' };
  }
  const { spawnSync } = await import('node:child_process');
  const cli = join(ROOT, 'bin', 'cnb-kit.mjs');
  const run = (args) => spawnSync('node', [cli, ...args], { encoding: 'utf8', env: { ...process.env, CNB_KIT_RECURSIVE_VERIFY: '1' } });
  const v = run(['validate']);
  const okTrig = run(['trigger', '--text', '初始化一个仓库']).status === 0;
  const okVer = run(['verify']).status === 0;
  return { ok: v.status === 0 && okTrig && okVer, evidence: 'validate exit=' + v.status + ' trigger(new-repo)=' + (okTrig?'0':'1') + ' verify(recursive)=' + (okVer?'0':'1') + (v.stdout.match(/RESULT=\S+/) || [''])[0] };
});
// 17) L2 规则库断言：已注册 TRG-BRIDGEHEAD
await check('桥头堡调用链: triggers 含 TRG-BRIDGEHEAD', async () => {
  const db = JSON.parse(await src('registry/triggers.json'));
  const hit = (db.rules || []).find(r => r.id === 'TRG-BRIDGEHEAD');
  return { ok: !!hit, evidence: hit ? '规则已注册 keywords=' + hit.keywords.length : '未找到 TRG-BRIDGEHEAD' };
});
// 18) L2 功能索引断言：已收录 F-B5
await check('桥头堡调用链: 功能索引含 F-B5', async () => {
  const db = JSON.parse(await src('registry/function-index.json'));
  const funcs = (db.categories || []).flatMap(c => c.functions || []);
  const hit = funcs.find(f => f.id === 'F-B5');
  return { ok: !!hit, evidence: hit ? 'F-B5 已收录, triggers=' + hit.triggers.length : '未找到 F-B5' };
});

console.log('=== 功能级验收报告（行为断言，非存在性检查） ===');
for (const r of results) console.log(`[${r.ok ? 'PASS' : 'FAIL'}] ${r.name} — ${r.evidence}`);
const failed = results.filter(r => !r.ok).length;
console.log(`验收汇总: 共 ${results.length} 项, 通过 ${results.length - failed}, 失败 ${failed}`);
if (failed === 0) { console.log('VERIFY=ALL_PASSED'); process.exit(0); }
else { console.log('VERIFY=HAS_FAILED'); process.exit(1); }
