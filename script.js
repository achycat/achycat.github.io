(() => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const header = document.querySelector('.header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (!header || !toggle || !nav) return;

  // Native button activation supports Enter and Space; links keep normal Tab order.
  // This is disclosure navigation, so focus is never trapped inside the navigation.
  const mobile = window.matchMedia('(max-width: 900px)');
  let open = false;

  function renderMenu() {
    toggle.hidden = !mobile.matches;
    toggle.setAttribute('aria-expanded', String(mobile.matches && open));
    toggle.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
    nav.hidden = mobile.matches && !open;
    nav.classList.toggle('open', mobile.matches && open);
  }

  function closeMenu({ returnFocus = false } = {}) {
    const focusWasInNav = nav.contains(document.activeElement);
    open = false;
    renderMenu();
    if (mobile.matches && (returnFocus || focusWasInNav)) {
      toggle.focus({ preventScroll: true });
    }
  }

  function updateHeaderOffset() {
    const height = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--header-offset', (height + 20) + 'px');
  }

  function onBreakpointChange() {
    const active = document.activeElement;
    const focusWasInNav = nav.contains(active);
    const focusWasOnToggle = active === toggle;
    open = false;
    renderMenu();
    if (mobile.matches && focusWasInNav) {
      toggle.focus({ preventScroll: true });
    } else if (!mobile.matches && focusWasOnToggle) {
      const destination = nav.querySelector('[aria-current="page"]') || nav.querySelector('a');
      if (destination) destination.focus({ preventScroll: true });
    }
    updateHeaderOffset();
  }

  toggle.addEventListener('click', () => {
    open = !open;
    renderMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && open) {
      event.preventDefault();
      closeMenu({ returnFocus: true });
    }
  });

  // Close before an overlay can obscure a link that receives focus outside the header.
  document.addEventListener('focusin', event => {
    if (mobile.matches && open && !header.contains(event.target)) closeMenu();
  });

  document.addEventListener('click', event => {
    if (mobile.matches && open && !header.contains(event.target)) closeMenu();
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });

  if (typeof mobile.addEventListener === 'function') {
    mobile.addEventListener('change', onBreakpointChange);
  } else {
    mobile.addListener(onBreakpointChange);
  }

  // Only collapse navigation after all its handlers have been initialized.
  header.classList.add('nav-enhanced');
  renderMenu();
  updateHeaderOffset();
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateHeaderOffset).observe(header);
  } else {
    window.addEventListener('resize', updateHeaderOffset);
  }
  // No reveal observer, timers, flashing, parallax, or motion-dependent content.
})();
