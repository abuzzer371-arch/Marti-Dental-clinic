const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace form tag
html = html.replace(/<form id="appointmentForm" onsubmit="submitForm\(event\)">/, 
`<form id="appointmentForm" action="https://formsubmit.co/hubeyibyimer500@gmail.com" method="POST" onsubmit="handleEmailSubmit(event)">
                        <input type="hidden" name="_subject" value="New Appointment Request - Marti Dental">
                        <input type="hidden" name="_next" id="nextUrl" value="">
                        <input type="hidden" name="_captcha" value="false">
                        <input type="text" name="_honey" style="display:none">`);

// Replace the script section
const scriptStartStr = `        function submitForm(event) {`;
const scriptRegex = /function submitForm\(event\) \{[\s\S]*?<\/script>/;

const newScript = `function handleEmailSubmit(event) {
            // Set the _next URL dynamically to the current URL with success=true
            const nextUrl = window.location.href.split('?')[0] + '?success=true';
            document.getElementById('nextUrl').value = nextUrl;

            // Change button text
            const btn = document.getElementById('submitBtn');
            const isAm = document.body.classList.contains('lang-am');
            btn.innerHTML = isAm ? 'እየላከ ነው...' : 'Submitting...';
            
            // Allow form to submit natively (do not call preventDefault)
            // Disable the button after a short delay so the form can submit
            setTimeout(() => {
                btn.disabled = true;
            }, 50);
            return true;
        }

        window.onload = function() {
            if (window.location.search.includes('success=true')) {
                showPopup();
                // Clean the URL without refreshing
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        }

        function showPopup() {
            document.getElementById('success-popup').classList.add('show');
        }

        function closePopup() {
            document.getElementById('success-popup').classList.remove('show');
        }
    </script>`;

html = html.replace(scriptRegex, newScript);

// Also remove any supabase script if it exists
html = html.replace(/<script type="module" src="\/src\/public-booking\.ts"><\/script>/g, '');

fs.writeFileSync('index.html', html);
console.log('Fixed index.html to use standard formsubmit');
