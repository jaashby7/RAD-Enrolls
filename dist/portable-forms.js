(() => {
  const config = window.RAD_FORM_CONFIG || {};
  const email = 'info@riveravenuedigital.com';
  document.querySelectorAll('form[data-rad-form]').forEach(form => {
    const key = form.dataset.radForm;
    const panel = form.closest('.portable-form-panel');
    const explanation = panel?.querySelector('[data-form-explanation]');
    const button = form.querySelector('[data-form-button]');
    const status = form.querySelector('.portable-status');
    let endpoint = '';
    try {
      const u = new URL(config[key] || '');
      if (u.protocol === 'https:' && !u.username && !u.password) endpoint = u.href;
    } catch {}
    // Native form POST only after the owner configures a publicly reachable HTTPS endpoint.
    if (endpoint) {
      form.action = endpoint;
      if (explanation) explanation.textContent = 'Complete the fields below to submit your request to RAD using its configured form service.';
      if (button) button.textContent = key === 'playbook' ? 'Request access' : 'Send request';
    } else {
      // Prevent accidental same-page POST when no integration has been configured.
      form.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(form);
        const body = ['Name: '+data.get('name'), 'Email: '+data.get('email'), 'Institution: '+data.get('institution'), '', 'Message:', String(data.get('message') || '')].join('\n');
        if (status) { status.hidden = false; status.textContent = 'Your email app should open. Review and send the prepared message. Nothing has been submitted yet.'; }
        window.location.href = 'mailto:'+email+'?subject='+encodeURIComponent(form.dataset.subject || 'RAD inquiry')+'&body='+encodeURIComponent(body);
      });
    }
    if (button) button.disabled = false;
  });
})();
