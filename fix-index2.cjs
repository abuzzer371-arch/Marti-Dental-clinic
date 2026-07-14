const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace form tag
html = html.replace(/<form id="appointmentForm" onsubmit="submitForm\(event\)">/, 
`<form id="appointmentForm" action="https://formsubmit.co/hubeyibyimer500@gmail.com" method="POST">
                        <input type="hidden" name="_subject" value="New Appointment Request - Marti Dental">
                        <input type="hidden" name="_next" value="https://marti-dental-clinic.vercel.app/">
                        <input type="hidden" name="_captcha" value="false">
                        <input type="text" name="_honey" style="display:none">`);

// Remove submitForm script entirely to avoid conflicts
const scriptRegex = /<script>\s*function submitForm\(event\) \{[\s\S]*?<\/script>/;
html = html.replace(scriptRegex, `<script>
        // FormSubmit handles the submission now
        function showPopup() {
            document.getElementById('success-popup').classList.add('show');
        }
        function closePopup() {
            document.getElementById('success-popup').classList.remove('show');
        }
        
        // Show popup if url has success param (if we wanted to add ?success=true to _next)
        window.onload = function() {
            if (window.location.search.includes('success=true')) {
                showPopup();
            }
        }
    </script>`);

fs.writeFileSync('index.html', html);
console.log('Fixed index.html again');
