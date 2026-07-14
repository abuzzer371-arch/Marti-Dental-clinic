const fs = require('fs');
let code = fs.readFileSync('vite.config.ts', 'utf8');
code = code.replace(/input:\s*\{\s*main:\s*path\.resolve\(__dirname,\s*'index\.html'\)\s*\}/, 
`input: {
          main: path.resolve(__dirname, 'index.html'),
          admin: path.resolve(__dirname, 'admin.html')
        }`);
fs.writeFileSync('vite.config.ts', code);
console.log('Restored vite.config.ts');
