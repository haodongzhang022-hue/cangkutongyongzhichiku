#!/usr/bin/env node
// 桥头堡可消费 CLI（cnb-kit）
// 把本库沉淀的引擎（trigger-match / validate / verify）暴露为可跨仓库调用的命令，
// 供其他仓库 .cnb.yml 或本地 npm 脚本直接调用——真正『调用本库』而非复制 .mjs 文件。
//
// 用法（仓库内）：   node bin/cnb-kit.mjs <cmd> [--text "..."]
// 用法（跨仓库）：   npx cnb-kit trigger --text "..."       （发布为 npm 包后）
//                    node <本库路径>/bin/cnb-kit.mjs validate
// 子命令:
//   trigger [--text ...|--file ...|stdin]   触发引擎：一句话 → 命中规则 或 generic 兜底
//   validate                                 本库骨架结构校验
//   verify                                   行为验收（断言+证据，做了≠通过）
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HELP = `
cnb-kit —— 仓库通用能力库 · 桥头堡可消费 CLI
子命令:
  cnb-kit trigger [--text 一句话|--file x.txt|stdin]  触发引擎（命中规则/兜底）
  cnb-kit validate                                     本库骨架结构校验
  cnb-kit verify                                       行为验收（断言+证据）
示例:
  node bin/cnb-kit.mjs trigger --text "初始化一个仓库"
  node bin/cnb-kit.mjs trigger --file README.md
  node bin/cnb-kit.mjs validate
  node bin/cnb-kit.mjs verify
`;

const CMD2SCRIPT = { trigger: 'trigger-match.mjs', validate: 'validate.mjs', verify: 'verify.mjs' };
const [, , cmd, ...forward] = process.argv;

if (['help', '-h', '--help'].includes(cmd)) { console.log(HELP); process.exit(0); }

const script = CMD2SCRIPT[cmd];
if (!script) { console.error('[cnb-kit] 未识别的子命令: ' + (cmd || '(空)')); console.log(HELP); process.exit(1); }

// 转发到对应引擎脚本（保持退出码，供流水线做门禁）
const proc = spawn('node', [join(ROOT, 'scripts', script), ...forward], { stdio: 'inherit' });
proc.on('close', code => process.exit(code ?? 0));
