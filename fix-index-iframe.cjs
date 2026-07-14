const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace form tag
html = html.replace(/<form id="appointmentForm" action="https:\/\/formsubmit\.co\/[^"]+" method="POST" onsubmit="handleEmailSubmit\(event\)">/, 
`<iframe name="hidden_iframe" id="hidden_iframe" style="display:none;" onload="if(submitted){window.handleIframeLoad();}"></iframe>
                    <form id="appointmentForm" action="https://formsubmit.co/hubeyibyimer500@gmail.com" method="POST" target="hidden_iframe" onsubmit="handleEmailSubmit(event)">`);

// Replace the script section
const scriptRegex = /function handleEmailSubmit\(event\) \{[\s\S]*?<\/script>/;

const newScript = `let submitted = false;
        function handleEmailSubmit(event) {
            submitted = true;
            
            // Change button text
            const btn = document.getElementById('submitBtn');
            const isAm = document.body.classList.contains('lang-am');
            window.originalBtnText = btn.innerHTML;
            btn.innerHTML = isAm ? 'እየላከ ነው...' : 'Submitting...';
            
            // Do not disable button immediately to allow form submit to trigger
            return true;
        }

        window.handleIframeLoad = function() {
            if (submitted) {
                showPopup();
                document.getElementById('appointmentForm').reset();
                const btn = document.getElementById('submitBtn');
                if (window.originalBtnText) {
                    btn.innerHTML = window.originalBtnText;
                }
                submitted = false;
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

fs.writeFileSync('index.html', html);
console.log('Fixed index.html to use hidden iframe');
