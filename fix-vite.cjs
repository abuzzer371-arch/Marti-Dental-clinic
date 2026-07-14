const fs = require('fs');
let code = fs.readFileSync('vite.config.ts', 'utf8');
code = code.replace(/,\s*admin:\s*path\.resolve\(__dirname,\s*'admin\.html'\)/, '');
fs.writeFileSync('vite.config.ts', code);
console.log('Fixed vite.config.ts');
