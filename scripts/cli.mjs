#!/usr/bin/env node
import {
  cmdAdr,
  cmdAnki,
  cmdAudit,
  cmdCompare,
  cmdEntry,
  cmdMarkdown,
  cmdRoadmaps,
  cmdSearch,
  cmdStacks,
  cmdStats,
} from './cli/commands.mjs';

import { parseArgs } from 'node:util';

function parseCommand(argv) {
  const { values, positionals, tokens } = parseArgs({
    args: argv,
    allowPositionals: true,
    tokens: true,
    options: {
      json: { type: 'boolean' }, all: { type: 'boolean' },
      out: { type: 'string' }, context: { type: 'string' }, title: { type: 'string' },
      stack: { type: 'string' }, limit: { type: 'string' },
    },
  });
  const [cmd = 'stats', ...args] = positionals;
  const commands = new Map([
    ['stats', ['json']], ['search', ['limit']], ['adr', ['context', 'title', 'out']],
    ['anki', ['out']], ['markdown', ['all', 'out']], ['audit', ['stack']],
  ]);
  const seen = new Set();
  for (const token of tokens) {
    if (token.kind !== 'option') continue;
    const { name, value } = token;
    if (!commands.get(cmd)?.includes(name)) throw new Error(`Unexpected --${name} for ${cmd}`);
    if (seen.has(name)) throw new Error(`Duplicate --${name}`);
    if (value !== undefined && !value.trim()) throw new Error(`Empty --${name}`);
    seen.add(name);
  }
  const counts = new Map([['stats', 0], ['anki', 0], ['entry', 1], ['stacks', 1],
    ['roadmaps', 1], ['adr', 2], ['markdown', values.all ? 0 : 1]]);
  if (args.length > counts.get(cmd)) throw new Error(`Unexpected arguments for ${cmd}`);
  if (cmd === 'markdown' && !values.all && !args.length) throw new Error('Specify an entry or --all');
  if (values.stack && args.length) throw new Error('Use either --stack or explicit skill IDs');
  if (values.limit && (!/^[1-9]\d*$/.test(values.limit) || !Number.isSafeInteger(Number(values.limit)))) {
    throw new Error('--limit requires a positive integer');
  }
  return { cmd, args, flags: values };
}

let command;
try {
  command = parseCommand(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
const { cmd, args, flags } = command;
switch (cmd) {
  case 'stats':
    cmdStats(flags);
    break;
  case 'search':
    cmdSearch(args, flags);
    break;
  case 'entry':
    await cmdEntry(args);
    break;
  case 'compare':
    cmdCompare(args);
    break;
  case 'adr':
    cmdAdr(args, flags);
    break;
  case 'stacks':
    cmdStacks(args);
    break;
  case 'roadmaps':
    cmdRoadmaps(args);
    break;
  case 'anki':
    cmdAnki(flags);
    break;
  case 'markdown':
    await cmdMarkdown(args, flags);
    break;
  case 'audit':
    await cmdAudit(args, flags);
    break;
  default:
    console.error(`Unknown command "${cmd}". Available: stats, search, entry, compare, adr, stacks, roadmaps, anki, markdown, audit`);
    process.exit(1);
}
