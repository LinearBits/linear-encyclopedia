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

const HELP = `Usage: npm run --silent cli -- <command> [options]

  stats [--json]                                    Counts of entries, examples, terms and links (default)
  search <query> [--limit <n>]                      Ranked matches in names, aliases, summaries and terms
  entry <id>                                        One entry as Markdown
  compare [id] [id] [id]                            Two or more entries, or one comparison ID. No ID lists them
  adr <id> [alt,alt] [--title] [--context] [--out]  An architecture decision record
  stacks [id]                                       Reference stacks
  roadmaps [id]                                     Career roadmaps
  anki [--out <file>]                               The flashcards as an Anki deck
  markdown <id> | --all [--out <path>]              Entries as Markdown
  audit [id ...] | --stack <id>                     A launch checklist, or a check of the whole catalog`;

function parseCommand(argv) {
  const { values, positionals, tokens } = parseArgs({
    args: argv,
    allowPositionals: true,
    tokens: true,
    options: {
      json: { type: 'boolean' }, all: { type: 'boolean' },
      out: { type: 'string' }, context: { type: 'string' }, title: { type: 'string' },
      stack: { type: 'string' }, limit: { type: 'string' }, help: { type: 'boolean', short: 'h' },
    },
  });
  const [cmd = 'stats', ...args] = positionals;
  if (values.help || cmd === 'help') return { cmd: 'help', args: [], flags: {} };
  const commands = new Map([
    ['stats', ['json']], ['search', ['limit']], ['entry', []], ['compare', []], ['adr', ['context', 'title', 'out']],
    ['stacks', []], ['roadmaps', []], ['anki', ['out']], ['markdown', ['all', 'out']], ['audit', ['stack']],
  ]);
  if (!commands.has(cmd)) throw new Error(`Unknown command "${cmd}". Available: ${[...commands.keys()].join(', ')}`);
  const seen = new Set();
  for (const token of tokens) {
    if (token.kind !== 'option') continue;
    const { name, value } = token;
    if (!commands.get(cmd).includes(name)) throw new Error(`Unexpected --${name} for ${cmd}`);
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
// A reader such as `head` closes the pipe once it has enough. That is not a failure.
process.stdout.on('error', (error) => {
  if (error.code !== 'EPIPE') throw error;
  process.exit(0);
});

const { cmd, args, flags } = command;
try {
  switch (cmd) {
    case 'help':
      console.log(HELP);
      break;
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
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
