const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetIndex = code.indexOf('  return (\n    <div className="h-screen w-screen flex bg-');
if (targetIndex === -1) {
  console.log('Could not find return statement block');
  // Try another fallback search
  const fallbackIndex = code.indexOf('  return (\n');
  if (fallbackIndex !== -1) {
    code = code.substring(0, fallbackIndex);
  } else {
    process.exit(1);
  }
} else {
  code = code.substring(0, targetIndex);
}

const { newLayout } = require('./src/new_layout.cjs');

fs.writeFileSync('src/App.tsx', code + newLayout);
console.log('Successfully updated App.tsx layout');
