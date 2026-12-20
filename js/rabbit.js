(() => {
  const bar = document.createElement('div'); bar.id = 'rb-progress';
  const b = document.createElement('div'); b.id = 'rb-bunny';
  b.innerHTML = '<img src="/landing/bunny-eyes.webp?v=2" alt="" style="width:100%;display:block">';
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
