import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const oraclePath = process.argv[2];
if (!oraclePath) {
  throw new Error(
    'Usage: node scripts/validate-strategy-oracle.mjs <calculator-page.html>',
  );
}

const root = resolve(import.meta.dirname, '..');
const matrices = JSON.parse(
  readFileSync(resolve(root, 'src/data/strategy-matrices.json'), 'utf8'),
);
const oracle = readFileSync(resolve(oraclePath), 'utf8');

function extractOracleMatrix(name) {
  const match = oracle.match(
    new RegExp(`var\\s+${name}\\s*=\\s*(\\[[\\s\\S]*?\\n\\s*\\]);`),
  );
  if (!match?.[1]) throw new Error(`Oracle matrix ${name} was not found`);
  return JSON.parse(match[1].replace(/\/\/.*$/gm, ''));
}

const oracleMatrices = {
  h17: extractOracleMatrix('H17_2'),
  s17: extractOracleMatrix('S17_2'),
};

function resolveOracleCode(code, das, surrender) {
  if (code === 'QD') return das ? 'p' : 'd';
  if (code === 'QH') return das ? 'p' : 'h';
  if (code === 'QS') return das ? 'p' : 's';
  if (code.startsWith('R')) return surrender ? 'r' : code[1].toLowerCase();
  if (code.startsWith('D')) return 'd';
  return code.toLowerCase();
}

function firstAction(cell) {
  const action = cell?.[0]?.[0];
  const actionCodes = {
    hit: 'h',
    stand: 's',
    double: 'd',
    split: 'p',
    surrender: 'r',
  };
  return actionCodes[action];
}

const rows = [
  ...Array.from({ length: 16 }, (_, index) => ({
    section: 'hard',
    key: String(index + 5),
    oracleRow: index,
  })),
  ...Array.from({ length: 8 }, (_, index) => ({
    section: 'soft',
    key: String(index + 13),
    oracleRow: index + 17,
  })),
  ...Array.from({ length: 9 }, (_, index) => ({
    section: 'pair',
    key: String(index + 2),
    oracleRow: index + 26,
  })),
  { section: 'pair', key: 'A', oracleRow: 35 },
];

const mismatches = [];
for (const dealer of ['s17', 'h17']) {
  for (const das of [false, true]) {
    for (const surrender of [false, true]) {
      const configuration = `${dealer}-${das ? 'das' : 'ndas'}-${surrender ? 'ls' : 'nols'}`;
      for (const row of rows) {
        for (let dealerIndex = 0; dealerIndex < 10; dealerIndex += 1) {
          const actual = firstAction(
            matrices[configuration][row.section][row.key][dealerIndex],
          );
          const oracleCode = oracleMatrices[dealer][row.oracleRow][dealerIndex];
          const expected = resolveOracleCode(oracleCode, das, surrender);
          if (actual !== expected) {
            mismatches.push({
              configuration,
              situation: `${row.section}:${row.key}`,
              dealer: dealerIndex === 9 ? 'A' : String(dealerIndex + 2),
              actual,
              expected,
              oracleCode,
            });
          }
        }
      }
    }
  }
}

if (mismatches.length > 0) {
  console.error(JSON.stringify(mismatches, null, 2));
  throw new Error(
    `${mismatches.length} strategy cells disagree with the oracle`,
  );
}

console.log(
  'Validated 2,720 strategy cells against the independent calculator.',
);
