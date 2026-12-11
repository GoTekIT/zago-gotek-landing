/* ==========================================================================
   Zago Care by GoTek — Progressive Enhancement Script
   - Accessible mobile menu drawer
   - ARIA Product Tour tabs with keyboard navigation
   - Client OS detection for smart primary download CTA
   - Live GitHub Releases version & asset check (graceful fallback to v2.0.0)
   ========================================================================== */

(() => {
  'use strict';

  const DEFAULT_VERSION = '2.0.0';
  const REPO_SLUG = 'GoTekIT/zago-care';
  const RELEASES_PAGE = `https://github.com/${REPO_SLUG}/releases`;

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

  /* 2. Accessible Interactive Product Tour Tabs */
  const tabList = document.querySelector('[role="tablist"]');
  if (tabList) {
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
      if (focusTab && tabs[index]) {
        tabs[index].focus();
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
  }

  /* 3. OS Detection to Highlight Recommended Platform Card */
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
        // Fallback to Apple Silicon default on modern Macs
      }
      return 'mac-arm64';
    }
    if (isWin) return 'win-x64';
    return 'win-x64';
  };

  const applyPlatformHighlight = (platform) => {
    const cards = document.querySelectorAll('[data-os-card]');
    cards.forEach((card) => {
      const isMatch = card.getAttribute('data-os-card') === platform;
      card.classList.toggle('is-recommended', isMatch);
      const badge = card.querySelector('[data-os-badge]');
      if (badge) {
        badge.textContent = isMatch ? 'Phù hợp với máy bạn' : badge.getAttribute('data-default-badge') || '';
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

  /* 4. Live GitHub Release Sync (non-blocking progressive enhancement) */
  const syncLatestRelease = async () => {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) return;
      const release = await res.json();
      if (!release || !Array.isArray(release.assets) || release.assets.length === 0) return;

      const version = String(release.tag_name || DEFAULT_VERSION).replace(/^v/i, '');
      document.querySelectorAll('[data-app-version]').forEach((el) => {
        el.textContent = `v${version}`;
      });

      const winAsset = release.assets.find((a) => /\.exe$/i.test(a.name));
      const macArmAsset = release.assets.find((a) => /arm64\.dmg$/i.test(a.name));
      const macX64Asset = release.assets.find((a) => /x64\.dmg$/i.test(a.name));

      const map = [
        ['win-x64', winAsset],
        ['mac-arm64', macArmAsset],
        ['mac-x64', macX64Asset],
      ];

      map.forEach(([key, asset]) => {
        if (!asset) return;
        const card = document.querySelector(`[data-os-card="${key}"]`);
        if (!card) return;
        const link = card.querySelector('a[data-download-link]');
        const fileLabel = card.querySelector('[data-file-name]');
        if (link && asset.browser_download_url) {
          link.setAttribute('href', asset.browser_download_url);
        }
        if (fileLabel && asset.name) {
          const mb = asset.size ? ` · ${(asset.size / (1024 * 1024)).toFixed(1)} MB` : '';
          fileLabel.textContent = `${asset.name}${mb}`;
        }
      });
    } catch {
      // Offline or rate-limited: keep static v2.0.0 release links
      document.querySelectorAll('a[data-download-link]').forEach((a) => {
        if (!a.getAttribute('href')) a.setAttribute('href', RELEASES_PAGE);
      });
    }
  };

  detectPlatform().then((platform) => {
    applyPlatformHighlight(platform);
    syncLatestRelease().then(() => applyPlatformHighlight(platform));
  });
})();
