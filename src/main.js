const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || '';
const AGENT_WHATSAPP = '919266776898';

document.querySelector('#year').textContent = new Date().getFullYear();
const leadGate = document.querySelector('#lead-gate');
if (leadGate) leadGate.hidden = true;
const menuToggle = document.querySelector('#menu-toggle');
const siteMenu = document.querySelector('#site-menu');
const typesToggle = document.querySelector('#types-toggle');
const propertySubmenu = document.querySelector('#property-submenu');

function closeSiteMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open site menu');
  siteMenu.hidden = true;
  typesToggle.setAttribute('aria-expanded', 'false');
  propertySubmenu.hidden = true;
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open site menu' : 'Close site menu');
  siteMenu.hidden = isOpen;
  if (isOpen) { typesToggle.setAttribute('aria-expanded', 'false'); propertySubmenu.hidden = true; }
});
typesToggle.addEventListener('click', () => {
  const isOpen = typesToggle.getAttribute('aria-expanded') === 'true';
  typesToggle.setAttribute('aria-expanded', String(!isOpen));
  propertySubmenu.hidden = isOpen;
});
siteMenu.addEventListener('click', (event) => { if (event.target.closest('a')) closeSiteMenu(); });
document.addEventListener('click', (event) => { if (!event.target.closest('.nav-menu')) closeSiteMenu(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') { closeSiteMenu(); menuToggle.focus(); }
});


const form = document.querySelector('#lead-form');
const status = document.querySelector('#form-status');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const submit = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  const propertyType = String(data.property_type || '').trim();
  const payload = {
    name: String(data.name || '').trim(),
    mobile: String(data.phone || '').trim(),
    email: String(data.email || '').trim().toLowerCase(),
    project: propertyType === 'Apartments' ? 'Eldeco 7 Peaks Residences' : 'Premium property enquiry',
    property_type: propertyType,
    configuration: String(data.configuration || ''),
    timeline: String(data.timeline || ''),
    message: String(data.message || '').trim(),
    contact_consent: form.elements.consent.checked,
    consent_text_version: 'premium-property-v1',
    consented_at: new Date().toISOString(),
    source: 'realtorchaudhary-website',
    source_lead_id: 'site-' + crypto.randomUUID(),
    page_url: location.href,
    website: '',
  };
  submit.disabled = true;
  status.textContent = 'Sending your enquiry…';
  try {
    if (!N8N_WEBHOOK_URL.trim()) throw new Error('Enquiry connection is unavailable');
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams(payload),
    });
    if (!response.ok) throw new Error('Enquiry could not be saved');
    status.textContent = 'Thank you — your enquiry has been submitted. Nikhil will be in touch.';
    form.reset();
  } catch {
    status.textContent = 'We could not submit your enquiry just now. Please call or WhatsApp +91 92667 76898.';
  } finally {
    submit.disabled = false;
  }
});
