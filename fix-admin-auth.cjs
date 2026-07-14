const fs = require('fs');
let tsx = fs.readFileSync('src/admin.tsx', 'utf8');

if (!tsx.includes('VITE_SUPABASE_URL')) {
    console.log('No need to change admin');
}

