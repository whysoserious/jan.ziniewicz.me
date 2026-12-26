// The address is not in the page as text. It appears only after a click, so bots do not find it.
document.querySelectorAll('[data-m]').forEach(show => show.addEventListener('click', () => {
  const address = [...atob(show.dataset.m)].reverse().join('');
  const link = document.createElement('a');
  link.href = 'mailto:' + address;
  link.textContent = address;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'Copy';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      copy.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(link);   // no access to the clipboard: select the text
    }
  });
  if (show.matches('.write')) {                  // in a sentence: the sentence stays, the address is below
    const line = document.createElement('p');
    line.append(link, copy);
    show.closest('p').after(line);
    show.replaceWith(show.textContent);
  } else show.replaceWith(link, copy);
  link.focus();
}));
