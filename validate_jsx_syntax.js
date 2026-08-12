const fs = require('fs');
const parser = require('@babel/parser');
try {
  const code = fs.readFileSync('SuomiFlow (2).jsx', 'utf8');
  parser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator']
  });
  console.log('PARSE_OK');
} catch (e) {
  console.error('PARSE_ERROR');
  console.error(e.message);
  if (e.loc) console.error(`Line ${e.loc.line}, Column ${e.loc.column}`);
  process.exit(1);
}
