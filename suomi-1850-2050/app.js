(function () {
  'use strict';

  // Mobile nav
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Population chart
  const chartEl = document.getElementById('pop-chart');
  if (chartEl) {
    const data = [
      { year: '1850', value: 1.7 },
      { year: '1900', value: 2.7 },
      { year: '1950', value: 4.0 },
      { year: '2000', value: 5.2 },
      { year: '2025', value: 5.6 },
      { year: '2035', value: 5.4 },
      { year: '2050', value: 5.5 },
    ];
    const max = Math.max(...data.map((d) => d.value));
    data.forEach((d, i) => {
      const bar = document.createElement('div');
      bar.className = 'chart-bar';
      const fill = document.createElement('div');
      fill.className = 'chart-fill';
      const heightPct = (d.value / max) * 100;
      fill.style.height = '0%';
      const valueLabel = document.createElement('div');
      valueLabel.className = 'chart-value';
      valueLabel.textContent = d.value.toFixed(1) + ' M';
      const label = document.createElement('div');
      label.className = 'chart-label';
      label.textContent = d.year;
      bar.appendChild(valueLabel);
      bar.appendChild(fill);
      bar.appendChild(label);
      chartEl.appendChild(bar);
      setTimeout(() => {
        fill.style.height = heightPct + '%';
      }, 120 * i + 50);
    });
  }

  // Fade-in observer
  const items = document.querySelectorAll(
    '.timeline-item, .turn, .paradox-card, .cap-card, .scenario'
  );
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity .55s ease, transform .55s ease';
      obs.observe(el);
    });
  }
})();
