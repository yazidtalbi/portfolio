export function connectInquiryForm(id: string, failureMessage: string) {
  const form = document.querySelector<HTMLFormElement>(`#${id}-form`)!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = submit.querySelector('span')!;
  const submitLabel = label.textContent;
  const error = document.getElementById(`${id}-error`)!;
  const success = document.getElementById(`${id}-success`)!;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    const data = new FormData(form);
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    label.textContent = 'Sending…';
    error.textContent = '';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Inquiry delivery failed');

      form.hidden = true;
      success.hidden = false;
      success.querySelector<HTMLElement>('[tabindex="-1"]')?.focus();
    } catch {
      error.textContent = failureMessage;
    } finally {
      submit.disabled = false;
      form.removeAttribute('aria-busy');
      label.textContent = submitLabel;
    }
  });
}
