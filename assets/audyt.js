// Formularz zgłoszenia audytu (Web3Forms)
(() => {
  const form = document.getElementById('auditForm');
  const done = document.getElementById('auditDone');
  const error = document.getElementById('auditError');
  const button = form.querySelector('button');
  const site = form.elements.strona;

  // Oznaczenie kampanii działa tak samo jak na stronie głównej
  let variant = 'direct';
  try {
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get('v') || params.get('utm_campaign');
    if (fromUrl) sessionStorage.setItem('anicha_variant', fromUrl);
    variant = sessionStorage.getItem('anicha_variant') || 'direct';
  } catch { /* zablokowana pamięć przeglądarki nie może zatrzymać formularza */ }

  site.addEventListener('input', () => site.setCustomValidity(''));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(site.value.trim())) {
      site.setCustomValidity('Wpisz adres, na przykład mojastrona.pl');
      site.reportValidity();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    data.subject = `Darmowy audyt: ${data.firma}`;
    data.kampania = variant;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Wysyłam…';
    error.hidden = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message);
      form.hidden = true;
      done.hidden = false;
      done.focus();
      window.va?.('event', { name: 'audit_submit', data: { variant } });
    } catch {
      error.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
})();
