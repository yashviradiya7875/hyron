/** Copy buttons beside the phone number and email address. */
export function enableCopy() {
  const status = document.querySelector('[data-copy-status]');

  document.querySelectorAll('[data-copy]').forEach((button) => {
    let timer;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
      } catch {
        status.textContent = 'Could not copy';
        return;
      }
      button.classList.add('is-done');
      status.textContent = 'Copied';
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.classList.remove('is-done');
        status.textContent = '';
      }, 1800);
    });
  });
}
