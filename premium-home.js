// Animate only the tagline, without hiding content if JavaScript is unavailable.
document.addEventListener('DOMContentLoaded', async () => {
  await window.riganContentReady;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const block = document.querySelector('.home-testimonial blockquote');
  if (!block || block.closest('[hidden]')) return;
  // Wait for the homepage's published overrides to settle before wrapping words.
  requestAnimationFrame(() => {
    const tokens = Array.from(block.childNodes).flatMap(node => node.nodeName === 'BR' ? ['\n'] : node.textContent.split(/(\s+)/));
    const fragment = document.createDocumentFragment();
    for (const token of tokens) {
      if (token === '\n') fragment.append(document.createElement('br'));
      else if (/\S/.test(token)) {
        const word = document.createElement('span'); word.className = 'tagline-word'; word.textContent = token; fragment.append(word);
      } else fragment.append(document.createTextNode(token));
    }
    block.replaceChildren(fragment);
    const words = Array.from(block.querySelectorAll('.tagline-word'));
    block.classList.add('tagline-animating');
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      words.forEach((word,index) => { window.setTimeout(() => word.classList.add('is-visible'), Math.min(index * 55, 900)); });
    },{threshold:.4});
    observer.observe(block);
  });
});
