(() => {
  const html = document.documentElement;
  html.classList.add('enhanced');
  let choice;
  try { choice = localStorage.getItem('skills-hub.home-atlas.prototype.v1.theme'); } catch {}
  if (choice !== 'dark' && choice !== 'light') choice = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  html.dataset.theme = choice;
})();
