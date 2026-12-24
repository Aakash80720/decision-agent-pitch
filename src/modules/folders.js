// Folders stack with position: sticky. A folder taller than the window sticks by its lower edge instead,
// so all of it can be read before the next one covers it.
export function startFolders() {
  const folders = [...document.querySelectorAll('[data-folder]')];
  const place = () => {
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick'));
    document.documentElement.classList.toggle('tall', folders.some(f => f.offsetHeight > innerHeight - bar + 1));
    for (const folder of folders) {
      folder.style.setProperty('--top', `${Math.min(bar, innerHeight - folder.offsetHeight)}px`);
    }
  };
  const watch = new ResizeObserver(place);
  folders.forEach(folder => watch.observe(folder));
  addEventListener('resize', place);
  place();

  // With tall folders the text runs under the header, so the header turns solid there.
  new IntersectionObserver(([entry]) => {
    document.documentElement.classList.toggle('in-folders', entry.isIntersecting);
  }, { rootMargin: '0px 0px -99% 0px' }).observe(document.getElementById('folders'));
}
