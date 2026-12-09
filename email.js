// A mailto link does nothing on a computer with no mail app set up, and a page can't tell.
// So every click also copies the address and says so; the link still opens the mail app as usual.
document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
  const hint = link.querySelector('.close__hint');
  if (!hint) return;
  const address = link.getAttribute('href').slice('mailto:'.length);
  hint.setAttribute('aria-live', 'polite');
  let timer;
  link.addEventListener('click', () => {
    navigator.clipboard?.writeText(address).then(() => {
      hint.textContent = 'Email copied';
      clearTimeout(timer);
      timer = setTimeout(() => { hint.textContent = address; }, 4000);
    }, () => {}); // copy refused: the address stays on screen to select by hand
  });
});
