(() => {
  'use strict';

  /* ===================================================================
     ДАННЫЕ КАТАЛОГА
     В макете три разные плитки повторяются — замените на реальный список.
     ================================================================= */
  const TABS = [
    { id: 'all', label: 'Все капельницы' },
    { id: 'beauty', label: 'Красота' },
    { id: 'immunity', label: 'Иммунитет и восстановление' },
    { id: 'metabolism', label: 'Обмен веществ и печень' },
    { id: 'heart', label: 'Сердце и железо' },
    { id: 'surgery', label: 'До и после операции' },
  ];

  const BASE_ITEMS = [
    { title: 'Снятие отёчности лица и тела',
      desc: 'Поддерживает водно-солевой баланс и возвращает ощущение лёгкости',
      from: 6170, one: 7800 },
    { title: 'Золушка',
      desc: 'Поддерживает кожу, свежий и ухоженный вид',
      from: 8800, one: 11000 },
    { title: 'Рост волос и ногтей',
      desc: 'Восполняет вещества, важные для волос и ногтей',
      from: 8000, one: 10000 },
  ];

  const CATS = ['beauty', 'immunity', 'metabolism', 'heart', 'surgery'];
  const TOTAL = 14; // в макете 14 капельниц

  const ITEMS = Array.from({ length: TOTAL }, (_, i) => ({
    ...BASE_ITEMS[i % BASE_ITEMS.length],
    id: i,
    cat: CATS[i % CATS.length],
  }));

  // Описание для модалки (в макете есть только текст для «Энергия»)
  const DEFAULT_DESC =
    'Капельница «{name}» создана для комплексной поддержки организма в периоды повышенных нагрузок, ' +
    'усталости и снижения жизненного тонуса. Индивидуально подобранный состав помогает восполнить ' +
    'необходимые организму вещества, поддержать обменные процессы и вернуть ощущение бодрости, ' +
    'лёгкости и энергии.';

  /* ===================================================================
     УТИЛИТЫ
     ================================================================= */
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const rub = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽';

  const plural = (n, [one, few, many]) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  };

  const mqTablet = window.matchMedia('(max-width: 1100px)');
  const mqPhone = window.matchMedia('(max-width: 600px)');

  /* ===================================================================
     ПАКЕТ С КАПЕЛЬНИЦЕЙ
     ================================================================= */
  const bagTpl = $('#bag-tpl');
  function makeBag(scale = 1) {
    const el = bagTpl.content.firstElementChild.cloneNode(true);
    el.style.setProperty('--s', scale);
    return el;
  }
  // Масштаб пакета в плитке зависит от брейкпоинта
  const tileScale = () => (mqPhone.matches ? 0.36 : mqTablet.matches ? 0.7 : 1);

  /* ===================================================================
     КАТАЛОГ
     ================================================================= */
  const tabsEl = $('#tabs');
  const tilesEl = $('#tiles');
  const moreEl = $('#more');
  const moreBtn = $('#moreBtn');

  const state = { tab: 'all', expanded: false };

  const limit = () => (mqPhone.matches ? 6 : mqTablet.matches ? 8 : Infinity);

  function renderTabs() {
    tabsEl.innerHTML = '';
    TABS.forEach(t => {
      const b = document.createElement('button');
      b.className = 'tab' + (t.id === state.tab ? ' is-active' : '');
      b.type = 'button';
      b.role = 'tab';
      b.setAttribute('aria-selected', t.id === state.tab);
      b.textContent = t.label;
      b.addEventListener('click', () => {
        state.tab = t.id;
        state.expanded = false;
        renderTabs();
        renderTiles();
        b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      });
      tabsEl.append(b);
    });
  }

  function tileHTML(it) {
    return `
      <div class="tile__scene"></div>
      <div class="tile__text">
        <p class="tile__title">${it.title}</p>
        <p class="tile__desc">${it.desc}</p>
      </div>
      <div class="tile__bottom">
        <div class="tile__price">
          <strong>от ${rub(it.from)} в курсе</strong>
          <span>1 инфузия ${rub(it.one)}</span>
        </div>
        <span class="tile__more" aria-hidden="true"><img src="assets/icons/plus.svg" alt="" width="24" height="24"></span>
      </div>`;
  }

  function renderTiles() {
    const all = ITEMS.filter(i => state.tab === 'all' || i.cat === state.tab);
    const max = state.expanded ? Infinity : limit();
    const shown = all.slice(0, max);

    tilesEl.innerHTML = '';
    shown.forEach(it => {
      const b = document.createElement('button');
      b.className = 'tile';
      b.type = 'button';
      b.dataset.id = it.id;
      b.setAttribute('aria-label', `${it.title}: подробнее`);
      b.innerHTML = tileHTML(it);
      $('.tile__scene', b).append(makeBag(tileScale()));
      b.addEventListener('click', () => openDrip(it));
      tilesEl.append(b);
    });

    const hidden = all.length - shown.length;
    moreEl.hidden = hidden <= 0;
    if (hidden > 0) {
      moreBtn.textContent = `Показать все ${all.length} ${plural(all.length, ['капельницу', 'капельницы', 'капельниц'])}`;
    }
  }

  moreBtn.addEventListener('click', () => { state.expanded = true; renderTiles(); });
  [mqTablet, mqPhone].forEach(mq => mq.addEventListener('change', () => { state.expanded = false; renderTiles(); renderConsultBag(); }));

  /* ==================
     БЛОК ЗАПИСИ: пакет
     ================== */
  function renderConsultBag() {
    const host = $('.consult__bag');
    if (!host) return;
    host.innerHTML = '';
    const s = mqTablet.matches ? 1.3 : 1.84;
    host.append(makeBag(s));
    const bag = host.firstElementChild;
    bag.style.marginTop = '0';
  }

  /* ========
     МОДАЛКИ
     ======== */
  let lastFocus = null;
  const overlays = { drip: $('#modal-drip'), booking: $('#modal-booking') };

  function openModal(name) {
    const ov = overlays[name];
    if (!ov) return;
    Object.values(overlays).forEach(o => { if (o !== ov && !o.hidden) hardClose(o); });
    lastFocus = document.activeElement;
    ov.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => ov.classList.add('is-open'));
    const modal = $('.modal', ov);
    modal.style.transform = '';
    setTimeout(() => { const f = $('input,button', modal); (f || modal).focus?.({ preventScroll: true }); }, 50);
  }

  function hardClose(ov) {
    ov.classList.remove('is-open');
    ov.hidden = true;
  }

  function closeModal(ov) {
    ov.classList.remove('is-open');
    setTimeout(() => {
      ov.hidden = true;
      if (Object.values(overlays).every(o => o.hidden)) document.body.classList.remove('is-locked');
      lastFocus?.focus?.({ preventScroll: true });
    }, 250);
  }

  function openDrip(it) {
    $('#dripTitle').textContent = it.title;
    $('#dripText').textContent = it.text || DEFAULT_DESC.replace('{name}', it.title);

    const scene = $('#dripScene');
    scene.innerHTML = '';
    scene.append(makeBag(mqPhone.matches ? 0.5 : mqTablet.matches ? 0.8 : 1.3));

    const one = it.one;
    const full3 = one * 3, full6 = one * 6;
    const c3 = Math.floor(full3 * 0.85 / 100) * 100;
    const c6 = Math.floor(full6 * 0.8 / 100) * 100;
    $('#dripPrices').innerHTML = `
      <div class="price-row">
        <div class="price-row__name"><strong>1 инфузия</strong><span>Длительность 60 минут</span></div>
        <div class="price-row__val"><strong>${rub(one)}</strong></div>
      </div>
      <div class="price-row">
        <div class="price-row__name"><strong>Курс из 3 инфузий</strong><span>${rub(Math.floor(c3 / 3 / 10) * 10)} за инфузию</span></div>
        <div class="price-row__val"><strong>${rub(c3)}</strong>
          <span class="price-row__old"><s>${rub(full3)}</s><b>−15%</b></span></div>
      </div>
      <div class="price-row">
        <div class="price-row__name"><strong>Курс из 6 инфузий</strong><span>${rub(Math.floor(c6 / 6 / 10) * 10)} за инфузию</span></div>
        <div class="price-row__val"><strong>${rub(c6)}</strong>
          <span class="price-row__old"><s>${rub(full6)}</s><b>−20%</b></span></div>
      </div>`;
    openModal('drip');
  }

  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
      e.preventDefault();
      openModal(opener.dataset.open);
      return;
    }
    const closer = e.target.closest('[data-close]');
    if (closer) { closeModal(closer.closest('.overlay')); return; }
    if (e.target.classList.contains('overlay')) closeModal(e.target);
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = Object.values(overlays).find(o => !o.hidden);
    if (open) closeModal(open);
  });

  $$('[data-handle]').forEach(handle => {
    const modal = handle.closest('.modal');
    const ov = handle.closest('.overlay');
    let startY = 0, dy = 0, drag = false;

    handle.addEventListener('pointerdown', e => {
      if (!mqTablet.matches) return;
      drag = true; startY = e.clientY; dy = 0;
      handle.setPointerCapture(e.pointerId);
      modal.style.transition = 'none';
    });
    handle.addEventListener('pointermove', e => {
      if (!drag) return;
      dy = Math.max(0, e.clientY - startY);
      modal.style.transform = `translateY(${dy}px)`;
    });
    const end = () => {
      if (!drag) return;
      drag = false;
      modal.style.transition = '';
      if (dy > 120) closeModal(ov); else modal.style.transform = '';
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  });

  /* ======
     ФОРМЫ
     ====== */
  const formTpl = $('#form-tpl');

  function formatPhone(raw) {
    let d = raw.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ')';
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }

  function initForm(host) {
    const form = formTpl.content.firstElementChild.cloneNode(true);
    host.append(form);

    const name = form.elements.name;
    const phone = form.elements.phone;
    const agree = form.elements.agree;
    const err = $('.form__error', form);

    phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7'; });
    phone.addEventListener('blur', () => { if (phone.value === '+7') phone.value = ''; });
    phone.addEventListener('input', () => { phone.value = formatPhone(phone.value); });
    [name, phone].forEach(i => i.addEventListener('input', () => { i.classList.remove('is-invalid'); err.hidden = true; }));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const digits = phone.value.replace(/\D/g, '');
      const errors = [];
      name.classList.toggle('is-invalid', name.value.trim().length < 2);
      phone.classList.toggle('is-invalid', digits.length !== 11);
      if (name.value.trim().length < 2) errors.push('Укажите имя');
      if (digits.length !== 11) errors.push('Введите телефон полностью');
      if (!agree.checked) errors.push('Нужно согласие на обработку данных');
      if (errors.length) { err.textContent = errors.join('. ') + '.'; err.hidden = false; return; }

      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try {
        // TODO: подставьте свой endpoint
        // await fetch('/api/lead', { method: 'POST', headers: {'Content-Type':'application/json'},
        //   body: JSON.stringify({ name: name.value.trim(), phone: phone.value }) });
        await new Promise(r => setTimeout(r, 400));
        form.replaceWith(Object.assign(document.createElement('div'), {
          className: 'form-done',
          innerHTML: '<strong>Спасибо!</strong><span>Мы свяжемся с вами в ближайшее время.</span>',
        }));
      } catch {
        btn.disabled = false;
        err.textContent = 'Не удалось отправить. Попробуйте ещё раз.';
        err.hidden = false;
      }
    });
  }

  $$('[data-form]').forEach(initForm);

  /* =====
     ВИДЕО (заглушка — надо подключить будет свой плеер/iframe)
     ===== */
  $('#videoBtn')?.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('spektr:video', { detail: { id: 'what-is-iv' } }));
  });

  /* ======
     СТАРТ
     ====== */
  renderTabs();
  renderTiles();
  renderConsultBag();
})();
