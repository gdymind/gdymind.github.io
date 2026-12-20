(() => {
  const bar = document.createElement('div'); bar.id = 'rb-progress';
  const b = document.createElement('div'); b.id = 'rb-bunny';
  b.innerHTML = '<svg viewBox="0 0 40 40"><path d="M14 18C10 9 10 2 13 1.5S18 9 18 17Z" fill="#f7f0e2" stroke="#111" stroke-width="1.6"/><path d="M26 18C30 9 30 2 27 1.5S22 9 22 17Z" fill="#f7f0e2" stroke="#111" stroke-width="1.6"/><path d="M15 15.5C13 10 13 5 14 4.5S17 10 17 15Z" fill="#f2988a"/><path d="M25 15.5C27 10 27 5 26 4.5S23 10 23 15Z" fill="#f2988a"/><ellipse cx="20" cy="27" rx="13" ry="11" fill="#f7f0e2" stroke="#111" stroke-width="1.6"/><path d="M13 26q2.5-3 5 0M22 26q2.5-3 5 0" fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round"/><path d="M16 30q4 4 8 0" fill="none" stroke="#111" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="12" cy="30" rx="2.4" ry="1.6" fill="#f08a7a"/><ellipse cx="28" cy="30" rx="2.4" ry="1.6" fill="#f08a7a"/></svg>';
  document.body.append(bar, b);
  let last = 0;
  const upd = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    const p = h > 0 ? Math.min(1, scrollY / h) : 0;
    bar.style.width = (p * 100) + '%';
    b.style.left = Math.min(innerWidth - 16, Math.max(14, p * innerWidth)) + 'px';
    b.style.opacity = p > 0.005 ? 1 : 0;
    if (Math.abs(scrollY - last) > 120) { last = scrollY; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();
