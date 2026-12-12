for (const control of document.querySelectorAll<HTMLElement>('[data-rss-control]')) {
  const link = control.querySelector<HTMLAnchorElement>('[data-rss-link]');
  const button = control.querySelector<HTMLButtonElement>('[data-rss-copy]');
  const feedback = control.querySelector<HTMLElement>('[data-feedback]');
  const manual = control.querySelector<HTMLElement>('[data-rss-manual]');
  const address = manual?.querySelector('textarea');
  if (!link || !button || !feedback || !manual || !address) continue;

  const selectAddress = () => address.setSelectionRange(0, address.value.length);
  let reset: number | undefined;
  let pending = false;
  button.addEventListener('click', async () => {
    if (pending) return;
    pending = true;
    window.clearTimeout(reset);
    button.removeAttribute('data-copied');
    feedback.textContent = '';
    try {
      await navigator.clipboard.writeText(address.value);
      if (document.activeElement !== address) manual.hidden = true;
      button.setAttribute('data-copied', '');
      feedback.textContent = feedback.dataset.success ?? '';
      reset = window.setTimeout(() => button.removeAttribute('data-copied'), 1600);
    } catch {
      const showManual = manual.hidden;
      manual.hidden = false;
      if (showManual && document.activeElement === button) selectAddress();
      feedback.textContent = feedback.dataset.failure ?? '';
    } finally {
      pending = false;
    }
  });
  address.addEventListener('focus', selectAddress);
  address.addEventListener('click', selectAddress);
  control.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || manual.hidden) return;
    if (event.target !== button && event.target !== address) return;
    event.preventDefault();
    manual.hidden = true;
    feedback.textContent = '';
    if (event.target === address) button.focus();
  });
  link.hidden = true;
  button.hidden = false;
}
