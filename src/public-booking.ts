import { supabase } from './lib/supabase';

async function initServices() {
    try {
        const { data: services, error } = await supabase
            .from('services')
            .select('id, name')
            .eq('is_active', true);
            
        if (!error && services && services.length > 0) {
            const select = document.querySelector('select[name="service"]') as HTMLSelectElement;
            if (select) {
                const placeholders = Array.from(select.querySelectorAll('option[disabled]'));
                select.innerHTML = '';
                placeholders.forEach(p => select.appendChild(p));
                
                services.forEach(s => {
                    const option = document.createElement('option');
                    option.value = s.id;
                    option.textContent = s.name;
                    select.appendChild(option);
                });
            }
        }
    } catch (e) {
        console.warn("Could not load services from Supabase. Make sure you ran the SQL setup script.");
    }
}

// Run init
initServices();

(window as any).submitForm = async function(event: any) {
    event.preventDefault();
    const form = event.target;
    const btn = document.getElementById('submitBtn') as HTMLButtonElement;
    const isAm = document.body.classList.contains('lang-am');
    
    const originalTextHTML = btn.innerHTML;
    btn.innerHTML = isAm ? 'እየላከ ነው...' : 'Submitting...';
    btn.disabled = true;

    const formData = new FormData(form);
    const full_name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    let service_id = formData.get('service') as string;
    const appointment_date = formData.get('date') as string;

    try {
        // If we don't have a valid Supabase URL, it will throw immediately
        if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
            throw new Error("Supabase is not configured. Please add the URL and ANON_KEY to .env");
        }

        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(service_id);
        
        let insertData: any = {
            full_name,
            phone,
            appointment_date,
            status: 'pending'
        };
        
        if (isUUID) {
            insertData.service_id = service_id;
        } else {
            insertData.notes = "Requested service: " + service_id;
        }

        const { error } = await supabase
            .from('appointments')
            .insert([insertData]);
            
        if (error) {
            console.error("Supabase Error:", error);
            if (error.code === '42P01') { // table does not exist
                throw new Error("Database not set up! Please run the supabase-setup.sql script in your Supabase SQL Editor.");
            }
            throw error;
        }
        
        form.reset();
        (window as any).showPopup();
    } catch (error: any) {
        console.error(error);
        const errorMessage = error.message || 'An error occurred.';
        alert(isAm ? `ስህተት ተከስቷል። ${errorMessage}` : `Error: ${errorMessage}`);
    } finally {
        btn.innerHTML = originalTextHTML;
        btn.disabled = false;
    }
}
