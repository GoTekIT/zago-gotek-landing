/* ==========================================================================
   Zago Care by GoTek — Progressive Enhancement Script
   - Accessible mobile menu drawer
   - ARIA Tab groups (Product Tour + Industry Solutions) with keyboard nav
   - Native <dialog> full-screen screenshot lightbox
   - Client OS detection for smart primary download CTA
   - Live GitHub Releases auto-sync from GoTekIT/zago-care (cached 5m)
   ========================================================================== */

(() => {
  'use strict';

  const REPO_SLUG = 'GoTekIT/zago-care';
  const RELEASES_PAGE = `https://github.com/${REPO_SLUG}/releases`;
  const CACHE_KEY = 'zago_latest_release_v1';
  const CACHE_TTL_MS = 5 * 60 * 1000;

  /* 1. Mobile Navigation Drawer */
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileNav.classList.toggle('is-open', !expanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  /* 2. Reusable Accessible ARIA Tablists (Product Tour + Industry Solutions) */
  const industryImg = document.getElementById('industry-preview-img');
  const industryTitle = document.getElementById('industry-preview-title');
  const industryBadge = document.getElementById('industry-preview-badge');
  const industryCaption = document.getElementById('industry-preview-caption');
  const industryZoom = document.getElementById('industry-preview-zoom');

  document.querySelectorAll('[role="tablist"]').forEach((tabList) => {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

    const activateTab = (index, focusTab = false) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (panels[i]) {
          panels[i].hidden = !selected;
        }
      });

      const activeTab = tabs[index];
      if (activeTab && activeTab.hasAttribute('data-preview-src') && industryImg) {
        const src = activeTab.getAttribute('data-preview-src') || '';
        const title = activeTab.getAttribute('data-preview-title') || '';
        const badge = activeTab.getAttribute('data-preview-badge') || '';
        const caption = activeTab.getAttribute('data-preview-caption') || '';
        industryImg.src = src;
        industryImg.alt = caption || title;
        if (industryTitle) industryTitle.textContent = title;
        if (industryBadge) industryBadge.textContent = badge;
        if (industryCaption) industryCaption.textContent = caption;
        if (industryZoom) {
          industryZoom.setAttribute('data-zoom-src', src);
          industryZoom.setAttribute('data-zoom-caption', title);
        }
      }

      if (focusTab && activeTab) {
        activeTab.focus();
      }
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(idx));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
        if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          activateTab(next, true);
        }
      });
    });
  });

  /* 3. Native <dialog> Screenshot Lightbox */
  const lightbox = document.getElementById('screenshot-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.querySelector('[data-lightbox-close]');

  if (lightbox && lightboxImg && typeof lightbox.showModal === 'function') {
    document.querySelectorAll('[data-zoom-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lightboxImg.src = btn.getAttribute('data-zoom-src') || '';
        lightboxImg.alt = btn.getAttribute('data-zoom-caption') || 'Giao diện Zago Care';
        if (lightboxCaption) {
          lightboxCaption.textContent = btn.getAttribute('data-zoom-caption') || 'Zago Care Desktop';
        }
        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
    }

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.close();
      }
    });
  }

  /* 4. OS Detection for Smart Primary Download CTA */
  const detectPlatform = async () => {
    const ua = navigator.userAgent || '';
    const isMac = /Mac|Macintosh|MacIntel/i.test(ua);
    const isWin = /Win|Windows/i.test(ua);

    if (isMac) {
      try {
        if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
          const info = await navigator.userAgentData.getHighEntropyValues(['architecture']);
          if (info.architecture === 'x86') return 'mac-x64';
          if (info.architecture === 'arm') return 'mac-arm64';
        }
      } catch {
        // Fallback to Apple Silicon on modern macOS
      }
      return 'mac-arm64';
    }
    if (isWin) return 'win-x64';
    return 'win-x64';
  };

  const applyPlatformHighlight = (platform) => {
    document.querySelectorAll('[data-os-card]').forEach((card) => {
      const isMatch = card.getAttribute('data-os-card') === platform;
      card.classList.toggle('is-recommended', isMatch);
      const badge = card.querySelector('[data-os-badge]');
      if (badge) {
        badge.textContent = isMatch
          ? 'Phù hợp với máy bạn'
          : badge.getAttribute('data-default-badge') || '';
      }
    });

    const heroBtn = document.querySelector('[data-hero-download]');
    const targetLink = document.querySelector(`[data-os-card="${platform}"] a[data-download-link]`);
    if (heroBtn && targetLink) {
      const labelMap = {
        'win-x64': 'Tải cho Windows 64-bit',
        'mac-arm64': 'Tải cho macOS Apple Silicon',
        'mac-x64': 'Tải cho macOS Intel',
      };
      const textEl = heroBtn.querySelector('[data-hero-download-label]');
      if (textEl && labelMap[platform]) {
        textEl.textContent = labelMap[platform];
      }
      heroBtn.setAttribute('href', targetLink.getAttribute('href') || '#tai-ve');
    }
  };

  /* 5. Live GitHub Releases Auto-Sync (GoTekIT/zago-care) */
  const formatDateVi = (iso) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(d);
    } catch {
      return '';
    }
  };

  const formatMB = (bytes) => {
    if (!bytes || Number.isNaN(bytes)) return '';
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const applyReleaseData = (release) => {
    if (!release || !Array.isArray(release.assets) || release.assets.length === 0) return;

    const version = String(release.tag_name || '').replace(/^v/i, '');
    if (version) {
      document.querySelectorAll('[data-app-version]').forEach((el) => {
        el.textContent = `v${version}`;
      });
    }

    const publishedText = formatDateVi(release.published_at);
    document.querySelectorAll('[data-release-date]').forEach((el) => {
      if (publishedText) el.textContent = `Phát hành ${publishedText}`;
    });

    if (release.html_url) {
      document.querySelectorAll('[data-release-notes-link]').forEach((el) => {
        el.setAttribute('href', release.html_url);
      });
    }

    const winAsset = release.assets.find((a) => /\.exe$/i.test(a.name));
    const macArmAsset = release.assets.find((a) => /arm64\.dmg$/i.test(a.name));
    const macX64Asset = release.assets.find((a) => /x64\.dmg$/i.test(a.name));

    [
      ['win-x64', winAsset],
      ['mac-arm64', macArmAsset],
      ['mac-x64', macX64Asset],
    ].forEach(([key, asset]) => {
      if (!asset) return;
      const card = document.querySelector(`[data-os-card="${key}"]`);
      if (!card) return;
      const link = card.querySelector('a[data-download-link]');
      const fileLabel = card.querySelector('[data-file-name]');
      if (link && asset.browser_download_url) {
        link.setAttribute('href', asset.browser_download_url);
      }
      if (fileLabel && asset.name) {
        const sizeStr = formatMB(asset.size);
        fileLabel.textContent = sizeStr ? `${asset.name} · ${sizeStr}` : asset.name;
      }
    });
  };

  const fetchLatestRelease = async () => {
    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Date.now() - cached.ts < CACHE_TTL_MS && cached.data) {
          return cached.data;
        }
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    try {
      const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (res.ok) {
        const latest = await res.json();
        if (latest && Array.isArray(latest.assets) && latest.assets.some((a) => /\.(exe|dmg)$/i.test(a.name))) {
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: latest }));
          } catch {
            // Ignore quota errors
          }
          return latest;
        }
      }

      // Fallback: list recent non-draft releases that already have desktop binaries
      const listRes = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases?per_page=5`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (listRes.ok) {
        const releases = await listRes.json();
        const valid = Array.isArray(releases)
          ? releases.find((r) => !r.draft && Array.isArray(r.assets) && r.assets.some((a) => /\.(exe|dmg)$/i.test(a.name)))
          : null;
        if (valid) {
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: valid }));
          } catch {
            // Ignore
          }
          return valid;
        }
      }
    } catch {
      document.querySelectorAll('a[data-download-link]').forEach((a) => {
        if (!a.getAttribute('href')) a.setAttribute('href', RELEASES_PAGE);
      });
    }
    return null;
  };

  detectPlatform().then((platform) => {
    applyPlatformHighlight(platform);
    fetchLatestRelease().then((release) => {
      if (release) {
        applyReleaseData(release);
        applyPlatformHighlight(platform);
      }
    });
  });
})();
