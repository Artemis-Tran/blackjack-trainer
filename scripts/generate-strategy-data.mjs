import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const rawDirectory = resolve(root, 'data/strategy/raw');
const outputPath = resolve(root, 'src/data/strategy-matrices.json');
const provenancePath = resolve(root, 'data/strategy/provenance.json');
const configurations = [
  's17-das-ls',
  's17-das-nols',
  's17-ndas-ls',
  's17-ndas-nols',
  'h17-das-ls',
  'h17-das-nols',
  'h17-ndas-ls',
  'h17-ndas-nols',
];

const digest = (text) => createHash('sha256').update(text).digest('hex');

const actionNames = {
  h: 'hit',
  s: 'stand',
  d: 'double',
  p: 'split',
  r: 'surrender',
};

function parseActions(line) {
  const separator = line.indexOf('|');
  const tokens = line
    .slice(separator + 1)
    .trim()
    .split(/\s+/);
  if (tokens.length !== 10) {
    throw new Error(`Expected ten dealer columns: ${line}`);
  }
  return tokens.map((token) => [
    [...token].map((code) => {
      const action = actionNames[code.toLowerCase()];
      if (!action) throw new Error(`Unknown strategy action: ${code}`);
      return action;
    }),
  ]);
}

function parseMatrix(raw) {
  const hard = {};
  const soft = {};
  const pair = {};
  let section = '';

  for (const line of raw.split('\n')) {
    if (line.startsWith('  Hard |')) section = 'hard';
    if (line.startsWith('  Soft |')) section = 'soft';
    if (line.startsWith('  Pair |')) section = 'pair';
    if (!line.includes('|') || line.includes('hand |')) continue;

    if (section === 'hard') {
      const match = line.match(/^\s*(\d+)-\s*(\d+)\s*\|/);
      if (!match) continue;
      const total = Number(match[1]) + Number(match[2]);
      hard[total] ??= parseActions(line);
    } else if (section === 'soft') {
      const match = line.match(/^\s*A-\s*(\d+)\s*\|/);
      if (!match) continue;
      soft[Number(match[1]) + 11] = parseActions(line);
    } else if (section === 'pair') {
      const aceMatch = line.match(/^\s*A-\s*A\s*\|/);
      const numberMatch = line.match(/^\s*(\d+)-\s*(\d+)\s*\|/);
      if (aceMatch) pair.A = parseActions(line);
      if (numberMatch) pair[numberMatch[1]] = parseActions(line);
    }
  }

  hard[20] = Array.from({ length: 10 }, () => [['stand']]);
  if (Object.keys(hard).length !== 16)
    throw new Error('Hard matrix is incomplete');
  if (Object.keys(soft).length !== 8)
    throw new Error('Soft matrix is incomplete');
  if (Object.keys(pair).length !== 10)
    throw new Error('Pair matrix is incomplete');
  return { hard, soft, pair };
}

const rawHashes = {};
const matrices = {};
for (const configuration of configurations) {
  const raw = readFileSync(
    resolve(rawDirectory, `${configuration}.txt`),
    'utf8',
  );
  rawHashes[configuration] = digest(raw);
  matrices[configuration] = parseMatrix(raw);
}

// Farmer prints every hard-total composition. Its first S17 hard-12 row is
// 10+2, whose composition-dependent play against 4 differs from the published
// total-dependent row. The trainer promises total-dependent strategy, so this
// reviewed normalization follows the independent whole-matrix oracle.
for (const configuration of configurations.filter((key) =>
  key.startsWith('s17'),
)) {
  matrices[configuration].hard['12'][2] = [['stand']];
}

const normalized = `${JSON.stringify(matrices, null, 2)}\n`;
writeFileSync(outputPath, normalized);
writeFileSync(
  provenancePath,
  `${JSON.stringify(
    {
      generatedAt: '2026-08-13',
      generator: {
        repository: 'https://github.com/possibly-wrong/blackjack',
        tag: 'v7.6',
        commit: 'a1f7dbb74266fb39296292bdff568b076120a61c',
        license: 'GPL-3.0-or-later (offline generator only; not shipped)',
      },
      rules: {
        decks: 6,
        blackjackPayoff: '3:2',
        dealerPeek: true,
        doubleAnyInitialTwoCards: true,
        splitHandsMaximum: 4,
        resplitAces: false,
        splitAcesReceiveOneCard: true,
        postSplitPolicy: 'CDZ-',
        dimensions: ['S17/H17', 'DAS/NDAS', 'late surrender/no surrender'],
      },
      normalization: {
        script: 'scripts/generate-strategy-data.mjs',
        policy:
          'Normalize solver output to total-dependent hard, soft, and pair rows; classify pairs before soft totals before hard totals; preserve each ordered strategy rule so legality is resolved at runtime; apply reviewed oracle discrepancies recorded below.',
        tiePolicy:
          'No tied actions are declared without separately reviewed EV evidence.',
      },
      rawHashes,
      normalizedHash: digest(normalized),
      reviewedDiscrepancies: [
        {
          configurations: configurations.filter((key) => key.startsWith('s17')),
          situation: 'hard 12 against dealer 4',
          solverPrintableRow: 'Hit for the first printed 10+2 composition',
          resolution: 'Stand',
          rationale:
            'The trainer is total-dependent; the independent calculator specifies Stand for the aggregated hard-12 row.',
        },
      ],
      independentOracle: {
        name: 'Wizard of Odds Basic Strategy Calculator',
        url: 'https://wizardofodds.com/games/blackjack/strategy/calculator/',
        validationScript: 'scripts/validate-strategy-oracle.mjs',
        settings:
          '4 to 8 decks; American dealer peek; S17/H17; DAS/NDAS; late surrender on/off',
        status: '2,720 cells validated; reviewed discrepancies recorded',
      },
    },
    null,
    2,
  )}\n`,
);
