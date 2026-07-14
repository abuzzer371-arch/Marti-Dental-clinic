const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Restore footer admin login
if (!html.includes('Admin Login')) {
    html = html.replace(/<li><a href="#contact">Contact<\/a><\/li>/, 
`<li><a href="#contact">Contact</a></li>
                    <li><a href="/admin.html">Admin Login</a></li>`);
}

fs.writeFileSync('index.html', html);
console.log('Restored admin link');
