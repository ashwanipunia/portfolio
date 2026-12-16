/**
 * Academic Portfolio Web Application — Almanac System
 * Dr. Ashwani Punia, PhD | Biochemist & Mass Spectrometry Specialist
 *
 * Features:
 *  1. 2-Mode Switcher (Light Slate Stock / Dark Mode) — synced via localStorage
 *  2. Mobile Navigation Drawer & Back-to-Top
 *  3. Toast Notifications (safe DOM creation — only for clipboard/export/errors)
 *  4. Publications Interactive Explorer (Search, Type Filters, Topic Pills, Year, Accordions, BibTeX)
 */

document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================================
     1. 2-MODE SWITCHER (LIGHT STOCK / DARK MODE)
     ========================================================================= */
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;

  function normalizeTheme(themeName) {
    if (themeName === 'cosmic' || themeName === 'dark') return 'cosmic';
    return 'technical';
  }

  function applyTheme(themeName) {
    const validTheme = normalizeTheme(themeName);
    root.setAttribute('data-theme', validTheme);
    try {
      localStorage.setItem('theme', validTheme);
    } catch (e) {
      console.warn('LocalStorage unavailable:', e);
    }

    if (themeToggle) {
      const isLight = validTheme === 'technical';
      themeToggle.checked = isLight;
      themeToggle.setAttribute('aria-checked', isLight ? 'true' : 'false');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('change', () => {
      applyTheme(themeToggle.checked ? 'technical' : 'cosmic');
    });
  }

  let storedTheme = 'technical';
  try {
    storedTheme = localStorage.getItem('theme') || root.getAttribute('data-theme') || 'technical';
  } catch (e) {
    storedTheme = root.getAttribute('data-theme') || 'technical';
  }
  applyTheme(storedTheme);

  /* =========================================================================
     2. MOBILE NAVIGATION DRAWER
     ========================================================================= */
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.getElementById('primary-navigation');
  const navItems = document.querySelectorAll('.nav-links .nav-link');
  const mobileNavMedia = window.matchMedia('(max-width: 64rem)');

  function syncNavInert() {
    if (!navLinks) return;
    if (mobileNavMedia.matches) {
      navLinks.inert = !navLinks.classList.contains('active');
    } else {
      navLinks.inert = false;
    }
  }

  function setMenuOpen(isOpen, restoreFocus = false) {
    if (!hamburger || !navLinks) return;
    navLinks.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    const icon = hamburger.querySelector('span, i');
    if (icon) {
      icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }
    syncNavInert();
    if (!isOpen && restoreFocus) {
      hamburger.focus();
    }
  }

  if (hamburger && navLinks) {
    syncNavInert();
    mobileNavMedia.addEventListener('change', () => {
      if (!mobileNavMedia.matches && navLinks.classList.contains('active')) {
        setMenuOpen(false);
      } else {
        syncNavInert();
      }
    });

    hamburger.addEventListener('click', () => {
      setMenuOpen(!navLinks.classList.contains('active'));
    });

    navItems.forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') &&
          !navLinks.contains(e.target) &&
          !hamburger.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        setMenuOpen(false, true);
      }
    });
  }

  // Smooth Back to Top (respects prefers-reduced-motion)
  const backToTopBtn = document.querySelector('.back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* =========================================================================
     3. TOAST NOTIFICATION ENGINE (SAFE DOM, INVISIBLE ACTIONS ONLY)
     ========================================================================= */
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    toastContainer.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastContainer);
  }

  function showToast(message, icon = 'fa-check') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');

    const iconEl = document.createElement('span');
    iconEl.className = `fa-solid ${icon}`;
    iconEl.setAttribute('aria-hidden', 'true');

    const textEl = document.createElement('span');
    textEl.textContent = message;

    toast.appendChild(iconEl);
    toast.appendChild(textEl);
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastFadeOut 180ms var(--ease-in, cubic-bezier(0.7, 0, 0.84, 0)) forwards';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 180);
    }, 2600);
  }

  /* =========================================================================
     4. CLIPBOARD ACTIONS (EMAIL & CITATION)
     ========================================================================= */
  async function copyToClipboard(text, successMsg, icon) {
    if (!text) return;
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      showToast('Clipboard unavailable in this browser context.', 'fa-circle-exclamation');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg, icon);
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
      showToast('Unable to copy automatically. Please copy manually.', 'fa-circle-exclamation');
    }
  }

  document.querySelectorAll('.copy-email-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email');
      copyToClipboard(email, `Copied ${email}`, 'fa-envelope');
    });
  });

  document.querySelectorAll('.copy-cite-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const citation = btn.getAttribute('data-citation');
      copyToClipboard(citation, 'Citation copied in APA format', 'fa-quote-left');
    });
  });

  document.querySelectorAll('.copy-bibtex-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const citeBtn = btn.closest('.pub-card-actions')?.querySelector('.copy-cite-btn');
      const bibtex = btn.getAttribute('data-bibtex') || citeBtn?.getAttribute('data-bibtex');
      copyToClipboard(bibtex, 'BibTeX entry copied', 'fa-code');
    });
  });

  /* =========================================================================
     5. PUBLICATIONS EXPLORER (SEARCH, FILTERS, ACCORDIONS, BIBTEX)
     ========================================================================= */
  const pubSearchInput = document.getElementById('pub-search');
  const pubFilterBtns = document.querySelectorAll('.pub-filter-btn');
  const pubYearSelect = document.getElementById('pub-year-select');
  const pubResetBtn = document.getElementById('pub-clear-btn');
  const pubCards = document.querySelectorAll('.pub-card');
  const pubCountDisplay = document.getElementById('pub-count-display');

  if (pubCards.length > 0 && pubSearchInput) {
    const emptyState = document.getElementById('pub-empty-state');
    const emptyResetBtn = document.getElementById('pub-empty-reset');
    if (emptyResetBtn) {
      emptyResetBtn.addEventListener('click', resetFilters);
    }

    let activeTypeFilter = 'all';
    let activeYearFilter = 'all';
    let activeThemeFilter = 'all';
    let searchQuery = '';

    const themePills = document.querySelectorAll('.pub-theme-pill');

    function filterPublications() {
      let visibleCount = 0;

      pubCards.forEach(card => {
        const cardType = card.getAttribute('data-pub-type') || '';
        const cardYear = card.getAttribute('data-pub-year') || '';
        const cardProfile = card.getAttribute('data-profile') || '';
        const isFirstAuthor = card.getAttribute('data-first-author') === 'true';
        const cardText = card.textContent.toLowerCase();

        const matchesType = activeTypeFilter === 'all' || cardType === activeTypeFilter;
        const matchesYear = activeYearFilter === 'all' || cardYear === activeYearFilter;
        const matchesTheme = activeThemeFilter === 'all' ||
                             (activeThemeFilter === 'first-author' && isFirstAuthor) ||
                             cardProfile === activeThemeFilter ||
                             cardText.includes(activeThemeFilter.toLowerCase());
        const matchesSearch = !searchQuery || cardText.includes(searchQuery);

        if (matchesType && matchesYear && matchesTheme && matchesSearch) {
          card.removeAttribute('hidden');
          card.style.display = '';
          visibleCount++;
        } else {
          card.setAttribute('hidden', '');
          card.style.display = 'none';
        }
      });

      if (pubCountDisplay) {
        pubCountDisplay.textContent = visibleCount;
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
        emptyState.style.display = visibleCount > 0 ? 'none' : 'block';
      }
    }

    function resetFilters() {
      activeTypeFilter = 'all';
      activeYearFilter = 'all';
      activeThemeFilter = 'all';
      searchQuery = '';

      if (pubSearchInput) pubSearchInput.value = '';
      if (pubYearSelect) pubYearSelect.value = 'all';

      pubFilterBtns.forEach(btn => {
        const isAll = btn.getAttribute('data-filter') === 'all';
        btn.classList.toggle('active', isAll);
        btn.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      });

      themePills.forEach(pill => {
        const isAll = pill.getAttribute('data-theme-filter') === 'all';
        pill.classList.toggle('active', isAll);
        pill.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      });

      filterPublications();
    }

    themePills.forEach(pill => {
      pill.addEventListener('click', () => {
        themePills.forEach(p => {
          p.classList.remove('active');
          p.setAttribute('aria-pressed', 'false');
        });
        pill.classList.add('active');
        pill.setAttribute('aria-pressed', 'true');
        activeThemeFilter = pill.getAttribute('data-theme-filter') || 'all';
        filterPublications();
      });
    });

    const downloadBibtexBtn = document.getElementById('download-all-bibtex');
    if (downloadBibtexBtn) {
      downloadBibtexBtn.addEventListener('click', (e) => {
        e.preventDefault();
        let allBibtex = '% Academic Bibliography of Dr. Ashwani Punia, PhD\n% Generated from https://ashwanipunia.github.io/portfolio/\n\n';
        document.querySelectorAll('.copy-cite-btn').forEach(btn => {
          const bib = btn.getAttribute('data-bibtex');
          if (bib) allBibtex += bib + '\n\n';
        });

        const blob = new Blob([allBibtex], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Ashwani_Punia_Publications.bib';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast('Downloaded Ashwani_Punia_Publications.bib', 'fa-file-arrow-down');
      });
    }

    let debounceTimer;
    pubSearchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchQuery = e.target.value.trim().toLowerCase();
        filterPublications();
      }, 150);
    });

    pubFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        pubFilterBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        activeTypeFilter = btn.getAttribute('data-filter') || 'all';
        filterPublications();
      });
    });

    if (pubYearSelect) {
      pubYearSelect.addEventListener('change', (e) => {
        activeYearFilter = e.target.value;
        filterPublications();
      });
    }

    if (pubResetBtn) {
      pubResetBtn.addEventListener('click', resetFilters);
    }
  }

  // Publication Abstract Accordions (smooth grid-template-rows + inert)
  document.querySelectorAll('.pub-accordion-toggle').forEach(toggle => {
    const contentId = toggle.getAttribute('aria-controls');
    const content = document.getElementById(contentId);
    if (content) {
      content.removeAttribute('hidden');
      content.inert = toggle.getAttribute('aria-expanded') !== 'true';
    }

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      if (!content) return;
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !isExpanded;
      toggle.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
      content.classList.toggle('is-open', nextExpanded);
      content.inert = !nextExpanded;
      const icon = toggle.querySelector('span.fa-solid, i.fa-solid');
      const label = toggle.querySelector('span:last-child');
      if (icon) icon.className = nextExpanded ? 'fa-solid fa-angle-up' : 'fa-solid fa-angle-down';
      if (label) label.textContent = nextExpanded ? 'Hide Abstract' : 'View Abstract';
    });
  });
});
