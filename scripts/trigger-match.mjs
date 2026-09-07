// 条件触发引擎：任意输入文本（需求/变更/报错）→ 命中规则 → 行动指引 + 验收项
// 用法: node scripts/trigger-match.mjs --text "你的需求一句话"   (或 --file x.txt / stdin)
// 输出: JSON { matched:[{id,name,priority,action,verify}], fallback|null }
// 退出码: 有命中=0；无命中=1（调用方应走 TRG-GENERIC 兜底，禁止无路由硬跑）
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RULES_PATH = join(dirname(fileURLToPath(import.meta.url)), '..', 'registry', 'triggers.json');

export async function loadRules() {
  return JSON.parse(await readFile(RULES_PATH, 'utf8'));
}

const PRIORITY_ORDER = { P0: 0, P1: 1, P2: 2, P3: 3 };

export async function matchRules(text) {
  const db = await loadRules();
  const t = (text || '').toLowerCase();
  const hits = (db.rules || [])
    .filter(r => (r.keywords || []).some(k => t.includes(k.toLowerCase())))
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));
  return {
    matched: hits.map(r => ({ id: r.id, name: r.name, priority: r.priority, action: r.action, verify: r.verify })),
    fallback: hits.length ? null : (db.rules.find(r => r.id === 'TRG-GENERIC')?.action ?? null)
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const ai = process.argv.indexOf('--text');
  const af = process.argv.indexOf('--file');
  let text = '';
  if (ai >= 0) text = process.argv[ai + 1] ?? '';
  else if (af >= 0) text = await readFile(process.argv[af + 1], 'utf8');
  else {
    const chunks = [];
    for await (const c of process.stdin) chunks.push(c);
    text = Buffer.concat(chunks).toString('utf8');
  }
  const r = await matchRules(text);
  console.log(JSON.stringify(r, null, 2));
  if (!r.matched.length) console.error('[trigger-match] 无命中 → 必须走 TRG-GENERIC 兜底（禁止无路由硬跑）');
  process.exit(r.matched.length ? 0 : 1);
}
