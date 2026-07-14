const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace form tag
html = html.replace(/<form id="appointmentForm" action="https:\/\/formsubmit.co\/[^"]+" method="POST">/, '<form id="appointmentForm" onsubmit="submitForm(event)">');

// Remove hidden inputs
html = html.replace(/<input type="hidden" name="_subject"[^>]*>\s*/, '');
html = html.replace(/<input type="hidden" name="_next"[^>]*>\s*/, '');
html = html.replace(/<input type="hidden" name="_captcha"[^>]*>\s*/, '');
html = html.replace(/<input type="text" name="_honey"[^>]*>\s*/, '');

// Clean up inline script
const scriptRegex = /<script>\s*\/\/\s*FormSubmit handles the submission now[\s\S]*?<\/script>/;
html = html.replace(scriptRegex, `<script>
        // Use Supabase implementation from public-booking.ts
        function showPopup() {
            document.getElementById('success-popup').classList.add('show');
        }
        function closePopup() {
            document.getElementById('success-popup').classList.remove('show');
        }
    </script>`);

fs.writeFileSync('index.html', html);
console.log('Restored index.html to use Supabase');
