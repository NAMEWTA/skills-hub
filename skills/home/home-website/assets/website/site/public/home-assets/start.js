(() => {
  const html = document.documentElement;
  let choice;
  try { choice = localStorage.getItem('skills-hub.home-website.theme'); } catch {}
  if (choice !== 'dark' && choice !== 'light') choice = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  html.dataset.theme = choice;
})();
