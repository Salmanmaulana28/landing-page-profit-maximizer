/* ===== Petani Cerdas — Landing Paket Premium ===== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     PENGATURAN — ubah bagian ini saja
     ------------------------------------------------------------------
     waNumber       : nomor WhatsApp admin, format internasional tanpa + atau 0 di depan
     catalogFileId  : ID file PDF katalog di Google Drive.
                      Contoh link: https://drive.google.com/file/d/1AbCdEfGh/view
                      -> ID-nya adalah 1AbCdEfGh
                      Pastikan akses file: "Siapa saja yang memiliki link".
     ------------------------------------------------------------------ */
  var CONFIG = {
    waNumber: '6283121167377',
    catalogFileId: 'ISI_ID_FILE_GOOGLE_DRIVE'
  };

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };

  /* ---------- 1. Link WhatsApp dengan pesan otomatis ---------- */
  function setupWhatsApp() {
    $$('[data-wa]').forEach(function (el) {
      var text = el.getAttribute('data-wa');
      el.href = 'https://wa.me/' + CONFIG.waNumber + '?text=' + encodeURIComponent(text);
      el.target = '_blank';
      el.rel = 'noopener';
    });
  }

  /* ---------- 2. Menu mobile ---------- */
  function setupNav() {
    var toggle = $('.nav-toggle');
    var menu = $('#nav-menu');
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
      menu.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Tutup menu setelah memilih tautan
    $$('.nav-links a', menu).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  /* ---------- 3. Bayangan header saat di-scroll ---------- */
  function setupHeaderShadow() {
    var header = $('.site-header');
    if (!header) return;
    function update() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- 4. Tandai menu sesuai bagian yang sedang dilihat ---------- */
  function setupActiveLink() {
    var links = $$('.nav-links a[href^="#"]');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var active = map[entry.target.id];
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- 5. FAQ: buka satu per satu ---------- */
  function setupFaq() {
    var items = $$('.faq-item');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  /* ---------- 6. Animasi muncul saat scroll ---------- */
  function setupReveal() {
    var targets = $$('.reveal');
    if (!targets.length) return;
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- 7. Buka Katalog (modal) ---------- */
  function setupCatalog() {
    var modal = $('#katalog-modal');
    if (!modal) return;

    var frame = $('#katalog-frame');
    var fallback = $('#katalog-fallback');
    var actions = $('#katalog-actions');
    var newTab = $('#katalog-newtab');
    var download = $('#katalog-download');

    var id = CONFIG.catalogFileId;
    var ready = Boolean(id) && id.indexOf('ISI_') !== 0;
    var previewUrl = 'https://drive.google.com/file/d/' + id + '/preview';

    function open() {
      if (ready) {
        if (!frame.getAttribute('src')) frame.setAttribute('src', previewUrl);
        newTab.href = 'https://drive.google.com/file/d/' + id + '/view';
        download.href = 'https://drive.google.com/uc?export=download&id=' + id;
        frame.hidden = false;
        actions.hidden = false;
        fallback.hidden = true;
      } else {
        frame.hidden = true;
        actions.hidden = true;
        fallback.hidden = false;
      }

      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
      document.body.classList.add('modal-open');
      if (location.hash !== '#katalog') history.replaceState(null, '', '#katalog');
    }

    function close() {
      if (typeof modal.close === 'function') {
        modal.close();
      } else {
        modal.removeAttribute('open');
        onClosed();
      }
    }

    function onClosed() {
      document.body.classList.remove('modal-open');
      if (location.hash === '#katalog') history.replaceState(null, '', location.pathname + location.search);
    }

    $$('[data-open-catalog]').forEach(function (btn) {
      btn.addEventListener('click', open);
    });
    $$('[data-close-catalog]').forEach(function (btn) {
      btn.addEventListener('click', close);
    });

    // Klik di luar kotak (area gelap) menutup modal
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    // Esc atau close() memicu event ini
    modal.addEventListener('close', onClosed);

    // Link langsung: index.html#katalog membuka katalog otomatis
    if (location.hash === '#katalog') open();
  }

  /* ---------- 8. Tahun di footer ---------- */
  function setupYear() {
    var el = $('#year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  setupWhatsApp();
  setupNav();
  setupHeaderShadow();
  setupActiveLink();
  setupFaq();
  setupReveal();
  setupCatalog();
  setupYear();
})();
