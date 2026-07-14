const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const newScript = `        function submitForm(event) {
            event.preventDefault();
            const form = event.target;
            const btn = document.getElementById('submitBtn');
            const isAm = document.body.classList.contains('lang-am');
            
            const originalTextHTML = btn.innerHTML;
            btn.innerHTML = isAm ? 'እየላከ ነው...' : 'Submitting...';
            btn.disabled = true;

            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Use formsubmit.co for AJAX submission directly to email without opening mail app
            fetch("https://formsubmit.co/ajax/hubeyibyimer500@gmail.com", {
                method: "POST",
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    _subject: isAm ? "አዲስ የቀጠሮ ጥያቄ - Marti Dental" : "New Appointment Request - Marti Dental",
                    "Full Name": data.name,
                    "Phone Number": data.phone,
                    "Service": data.service,
                    "Date": data.date
                })
            })
            .then(response => response.json())
            .then(result => {
                form.reset();
                showPopup();
            })
            .catch(error => {
                console.error('Error submitting form:', error);
                alert(isAm ? 'ስህተት ተፈጥሯል፣ እባክዎ እንደገና ይሞክሩ' : 'An error occurred, please try again');
            })
            .finally(() => {
                btn.innerHTML = originalTextHTML;
                btn.disabled = false;
            });
        }

        function showPopup() {
            document.getElementById('success-popup').classList.add('show');
        }

        function closePopup() {
            document.getElementById('success-popup').classList.remove('show');
        }
    </script>`;

const oldScriptStart = `        function submitForm(event) {`;
const oldScriptPattern = /function submitForm\(event\) \{[\s\S]*?<\/script>/;

html = html.replace(oldScriptPattern, newScript.replace('        function submitForm(event) {', 'function submitForm(event) {'));

fs.writeFileSync('index.html', html);
console.log('Fixed index.html');
