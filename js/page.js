// Scroll reveals, the agents line and the menu bar.
warehouse($('.work canvas'));
reveal('.app,.farm li,.lab dl div');
const lines = $$('.agents path'), svg = $('.agents svg');
onScroll(() => { const t = still ? 1 : clamp((through(svg) - .12) / .5); lines.forEach(l => l.style.strokeDashoffset = 1 - t); $('nav').classList.toggle('solid', $('#rig').getBoundingClientRect().bottom < 60); });
