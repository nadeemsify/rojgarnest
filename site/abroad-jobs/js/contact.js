document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = document.getElementById('contactStatus');
  const button = form.querySelector('button[type="submit"]');
  const query = new URLSearchParams(location.search);
  for (const field of ['subject', 'vacancy_url']) if (query.get(field)) form.elements[field].value = query.get(field).slice(0, field === 'subject' ? 160 : 1500);
  const purpose = query.get('purpose');
  if (purpose && [...form.elements.purpose.options].some(option => option.value === purpose)) form.elements.purpose.value = purpose;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || form.elements._honey.value || !form.reportValidity()) return;
    button.disabled = true;
    status.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const payload = new FormData(form);
      payload.set('Enquiry Subject', payload.get('subject'));
      payload.set('subject', `Globally Approach — International Jobs: ${payload.get('purpose')}`);
      payload.set('botcheck', payload.get('_honey'));
      payload.delete('_honey');
      const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: payload, headers: { Accept: 'application/json' }, signal: controller.signal });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('The form service did not accept the message');
      form.reset();
      status.textContent = 'Your message was accepted by the email service. Thank you for contacting us.';
    } catch {
      status.textContent = 'Message could not be sent. Please try later or email contact@rojgarnest.in.';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
});
