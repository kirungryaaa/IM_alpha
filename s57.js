/* Этапы 5–7: данные из материалов команды, логика интерактива */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  const h = (tag, cls, html, parent) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html != null) el.innerHTML = html;
    if (parent) parent.appendChild(el);
    return el;
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const swap = el => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };
  const num = v => String(v).replace('.', ',');

  /* набор вкладок: кнопки с aria-selected и обработчик */
  function tabs(root, items, label, onPick, start = 0) {
    const btns = items.map((it, i) => {
      const b = h('button', '', label(it, i), root);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => pick(i));
      return b;
    });
    function pick(i) {
      btns.forEach((b, j) => b.setAttribute('aria-selected', i === j));
      onPick(items[i], i, btns[i]);
    }
    root.addEventListener('keydown', e => {
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = (i + d + btns.length) % btns.length;
      btns[n].focus(); pick(n);
    });
    pick(start);
    return { btns, pick };
  }

  /* ---------- счётчики ---------- */
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = parseFloat(el.dataset.count);
    if (reduce) return;
    const t0 = performance.now(), dur = 1100;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ---------- 1. воронка ---------- */
  const FUNNEL = [
    { t: 'Знание о бренде', layer: 'Brandformance', ch: 'VK, видео, Telegram', cjm: 'Осознание и поиск', job: 'Показать проблему непрозрачной маржи до того, как селлер начнёт искать банк' },
    { t: 'Понимание', layer: 'Brandformance', ch: 'PR, экспертный контент', cjm: 'Осознание и поиск', job: 'Объяснить, куда уходят деньги: комиссии, логистика, возвраты' },
    { t: 'Рассмотрение', layer: 'Performance', ch: 'SEO, поиск, кейсы, калькулятор', cjm: 'Сравнение', job: 'Ответить на вопросы о комиссиях и смене банка' },
    { t: 'Пробная покупка', layer: 'Performance', ch: 'Лендинг, ретаргетинг, консультация', cjm: 'Открытие и переезд', job: 'Объяснить условия и порядок открытия второго счёта' },
    { t: 'Предпочтение', layer: 'CRM', ch: 'Первый платёж, приложение, менеджер', cjm: 'Первый опыт', job: 'Довести до первой операции через новый счёт' },
    { t: 'Лояльность', layer: 'CRM', ch: 'CRM, рекомендации, сообщество', cjm: 'Кредит и рост, лояльность', job: 'Поддерживать регулярное использование и звать в клуб' }
  ];
  const LAYER = { Brandformance: 'is-l1', Performance: 'is-l2', CRM: 'is-l3' };
  const fCard = $('#funnel-card');
  tabs($('#funnel-steps'), FUNNEL, (s, i) => `<span class="funnel__n">${i + 1}</span><span class="funnel__t">${s.t}</span><span class="funnel__l">${s.layer}</span>`, (s, i, b) => {
    fCard.innerHTML = `<span class="tag">${s.layer}</span><h3>${s.t}</h3><p class="who">${s.ch}</p><p class="why">${s.job}. Шаг CJM: ${s.cjm.toLowerCase()}</p>`;
    swap(fCard);
  });
  [...$('#funnel-steps').children].forEach((b, i) => { b.classList.add('funnel__step', LAYER[FUNNEL[i].layer]); b.style.setProperty('--w', (100 - i * 9) + '%'); });
  ['Охват', 'CTR', 'CPL', 'CPA', 'Активация', 'Удержание', 'CAC', 'LTV'].forEach(k => h('span', 'chip', k, $('#kpi')));

  /* ---------- 2. лестница Ханта ---------- */
  const HUNT = [
    { t: 'Не видит проблемы', c: 'Видео «Заказы растут. А контроль?»', w: 'Заказы идут, и селлеру кажется, что с деньгами всё в порядке' },
    { t: 'Осознаёт проблему', c: 'Чек-лист сверки выплат и комиссий', w: 'Замечает, что выручка растёт быстрее, чем деньги на счёте' },
    { t: 'Сравнивает варианты', c: 'Калькулятор маржи и обзор способов учёта', w: 'Ищет, как посчитать прибыль после всех расходов' },
    { t: 'Выбирает решение', c: 'Кейс второго счёта и консультация', w: 'Сравнивает банки и боится переезда' },
    { t: 'Готов действовать', c: 'Лендинг с заявкой на открытие счёта', w: 'Нужна понятная форма и сроки' }
  ];
  const hunt = $('#hunt'), huntOut = $('#huntOut'), huntCard = $('#huntCard'), ladder = $('#ladder');
  HUNT.forEach((s, i) => { const d = h('span', 'ladder__s', '', ladder); d.style.height = (28 + i * 18) + 'px'; });
  const setHunt = () => {
    const i = +hunt.value - 1, s = HUNT[i];
    huntOut.textContent = `${i + 1} из 5`;
    [...ladder.children].forEach((d, j) => d.classList.toggle('is-on', j <= i));
    huntCard.innerHTML = `<span class="tag">Ступень ${i + 1}</span><h3>${s.t}</h3><p class="why">${s.w}</p><p class="who">→ ${s.c}</p>`;
    swap(huntCard);
  };
  hunt.addEventListener('input', setHunt); setHunt();

  /* контент-микс: кольцевая диаграмма */
  const MIX = [
    { t: 'Экспертный', p: 40, ex: 'чек-листы, налоги, комиссии, ответы на частые вопросы', c: '#FFFFFF' },
    { t: 'Вовлекающий', p: 30, ex: 'опросы, тесты, калькуляторы', c: '#FA998C' },
    { t: 'Продающий', p: 20, ex: 'кейсы, отзывы, консультации, посты о болях', c: '#1C1C1C' },
    { t: 'Имиджевый', p: 10, ex: 'истории роста и ценности бренда', c: '#B8261F' }
  ];
  const mixSvg = $('#mixSvg'), R0 = 70, CIRC = 2 * Math.PI * R0;
  let acc = 0;
  const arcs = MIX.map(m => {
    const a = svg('circle', { cx: 100, cy: 100, r: R0, fill: 'none', stroke: m.c, 'stroke-width': 34, 'stroke-dasharray': `0 ${CIRC}`, transform: `rotate(${-90 + acc * 3.6} 100 100)`, class: 'mix__arc' }, mixSvg);
    a.dataset.len = (m.p / 100) * CIRC - 2;
    acc += m.p; return a;
  });
  const mixBig = svg('text', { x: 100, y: 108, 'text-anchor': 'middle', class: 'mix__big' }, mixSvg);
  const drawMix = () => arcs.forEach(a => a.setAttribute('stroke-dasharray', `${a.dataset.len} ${CIRC}`));
  tabs($('#mixLegend'), MIX, m => `<i style="background:${m.c}"></i>${m.t}<b>${m.p}%</b>`, (m, i) => {
    arcs.forEach((a, j) => a.classList.toggle('is-dim', j !== i));
    mixBig.textContent = m.p + '%';
    $('#mixNote').textContent = m.ex[0].toUpperCase() + m.ex.slice(1);
  });

  /* 11 поводов */
  const REASONS = [
    ['Непрозрачная прибыль на маркетплейсах', 'Статья и инфографика', 'Telegram, VK, медиа', 0],
    ['Запуск калькулятора селлера', 'Калькулятор, лид-магнит', 'Лендинг, Директ, Telegram', 0],
    ['Истории предпринимателей', 'Интервью, видео, кейсы', 'VK, Telegram, медиа', 0],
    ['Как начать продавать на маркетплейсах', 'Гайд, чек-лист', 'SEO, блог, VK', 0],
    ['Обзор банковских решений для селлеров', 'Сравнительная статья', 'Сайт, поиск, SEO', 1],
    ['Подготовка к распродажам', 'Вебинар, чек-лист', 'Telegram, email, партнёры', 1],
    ['Открытие расчётного счёта', 'Баннер, консультация', 'Лендинг, ретаргетинг', 1],
    ['Первые шаги после открытия', 'Инструкции', 'Email, приложение, push', 2],
    ['Запуск «Альфа Клуба селлеров»', 'Анонс, онлайн-встреча', 'Telegram, VK, CRM', 2],
    ['Новые правила площадок и законы', 'Дайджест, комментарий', 'Telegram, блог, email', 2],
    ['Масштабирование бизнеса', 'Интервью, вебинар', 'Медиа, мероприятия, CRM', 2]
  ];
  const reasonsEl = $('#reasons');
  const reasonLis = REASONS.map((r, i) => h('li', 'reason', `<span class="reason__n">${String(i + 1).padStart(2, '0')}</span><span><b>${r[0]}</b><small>${r[1]} – ${r[2]}</small></span>`, reasonsEl));
  tabs($('#phases'), ['Узнаёт и ищет', 'Выбирает банк', 'Уже клиент'], (t, i) => `${t}<b>${[4, 3, 4][i]}</b>`, (t, i) => {
    reasonLis.forEach((li, j) => li.classList.toggle('is-on', REASONS[j][3] === i));
  });

  /* ---------- 3. клуб ---------- */
  const SHARES = {
    club: [['Экспертный', 45], ['Вовлекающий', 35], ['Имиджевый', 15], ['Продуктовый', 5]],
    brand: [['Экспертный', 40], ['Вовлекающий', 30], ['Имиджевый', 10], ['Продающий', 20]]
  };
  const sharesEl = $('#shares');
  const shareRows = SHARES.club.map(() => h('div', 'share', '<span class="share__t"></span><span class="share__track"><span class="share__fill"></span></span><b class="share__v"></b>', sharesEl));
  tabs($('#shareSeg'), ['club', 'brand'], k => k === 'club' ? 'В клубе' : 'В бренде', k => {
    SHARES[k].forEach(([t, p], i) => {
      const r = shareRows[i];
      $('.share__t', r).textContent = t; $('.share__v', r).textContent = p + '%';
      $('.share__fill', r).style.transform = `scaleX(${p / 50})`;
      r.classList.toggle('is-hot', i === 3);
    });
  });

  const DAYS = [
    ['Пн', 'Новости площадок', 'Что изменилось на WB и Ozon, кого касается и что сделать'],
    ['Вт', 'Шаблон недели', 'Таблица, чек-лист или калькулятор с примером'],
    ['Ср', 'Итог «Спроси коллегу»', 'Модератор собирает лучшие ответы на вопрос участника'],
    ['Чт', 'Разбор, эфир или голосование', 'Разбор раз в 3–4 недели, эфир с экспертом раз в 2–3 недели'],
    ['Пт', 'Итоги недели', 'Лучшие ответы, новые шаблоны, анонсы. Раз в две недели история «было → стало»'],
    ['Сб–Вс', 'Тишина', 'Чат открыт, плановых постов нет']
  ];
  const dayCard = $('#dayCard');
  tabs($('#days'), DAYS, d => d[0], d => { dayCard.innerHTML = `<span class="tag">${d[0]}</span><h3>${d[1]}</h3><p class="why">${d[2]}</p>`; swap(dayCard); });

  const WEEKS = [
    ['Запуск клуба', 'Правила, знакомство, опрос «что сложнее: маржа, выплаты или закупки?»', 'Приглашение через CRM'],
    ['Реальная маржа', 'Шаблон маржи по одному товару, голосование за тему разбора', 'Анонс открытого эфира'],
    ['Куда уходят деньги', 'Эфир с аналитиком: комиссии, логистика, возвраты', 'Открытый эфир для новичков'],
    ['Разбор №1', '«Заказов больше, а денег на закупку не хватает», конспект и шаблон', 'Разбор кейса'],
    ['Сверка выплат', 'Опрос «что вы применили?», чек-лист сверки выплат WB и Ozon', 'Обратная связь'],
    ['Подготовка к сезону', 'Календарь денежного потока, эфир с бухгалтером, первая история «было → стало»', 'Эфир с экспертом'],
    ['Разбор №2', 'Закупка к акции, если выплата приходит позже', 'Разбор кейса'],
    ['Итоги пилота', 'Опрос удовлетворённости, подборка историй и шаблонов', 'Набор через Альфа-Конфу ECOM']
  ];
  const weekCard = $('#weekCard');
  const wk = tabs($('#weeks'), WEEKS, (w, i) => String(i + 1), (w, i) => {
    weekCard.innerHTML = `<span class="tag">Неделя ${i + 1}</span><h3>${w[0]}</h3><p class="why">${w[1]}</p><p class="who">${w[2]}</p>`;
    swap(weekCard);
  });
  wk.btns.forEach((b, i) => { if (i === 3 || i === 6) b.classList.add('is-hot'); b.setAttribute('aria-label', 'Неделя ' + (i + 1)); });

  [['Запрос', '«Заказов стало больше, а денег на закупку не хватает»'], ['Данные', 'Автор приносит обезличенные цифры по одной позиции'], ['Разбор', 'Участники сверяют комиссии, логистику, возвраты и даты выплат'], ['Итог', 'Автор уходит с конкретным шагом, остальные получают шаблон']]
    .forEach(([a, b]) => h('li', '', `<b>${a}</b><span>${b}</span>`, $('#caseFlow')));

  /* ---------- 4. подписка и popup ---------- */
  const WAYS = [
    { t: 'Форма и калькулятор', why: 'Селлеру нужен расчёт реальной прибыли с учётом комиссий и логистики. За полезный инструмент он охотно оставит почту', how: 'Форма на странице калькулятора и в блоге. Согласие человек отмечает сам и подтверждает по ссылке в письме' },
    { t: 'Партнёры и вебинары', why: 'Селлеры читают экспертов, образовательные платформы и сервисы аналитики', how: 'Приглашение на вебинар «Как управлять финансами селлера». Регистрация на лендинге банка, базы партнёров банку не передаются' },
    { t: 'Popup с гайдом', why: 'Ловит тех, кто пока не готов открыть счёт, и предлагает гайд «Как считать реальную прибыль на маркетплейсах»', how: 'Почта, отдельная галочка на рассылку и подтверждение через письмо' }
  ];
  const wayCard = $('#wayCard');
  tabs($('#waySeg'), WAYS, w => w.t, w => {
    wayCard.innerHTML = `<h3>${w.t}</h3><p class="why"><b>Почему подходит.</b> ${w.why}</p><p class="why"><b>Как собираем.</b> ${w.how}</p>`;
    swap(wayCard);
  }, 2);
  [['Частота', 'не чаще раза за визит, повтор через 14 дней, всего не больше двух показов'], ['Компьютер', 'при попытке уйти со страницы после 30 секунд, по центру экрана'], ['Телефон', 'после двух страниц или 60% статьи, нижней панелью'], ['Не показываем', 'подписчикам и тем, кто заполняет заявку'], ['KPI', 'CR формы, Double Opt-in Rate, CPS, Open Rate, CTR, Unsubscribe Rate, CR в заявку']]
    .forEach(([a, b]) => h('li', '', `<b>${a}</b>${b}`, $('#popRules')));

  const sheet = $('#sheet'), sheetBody = $('#sheetBody');
  let lastFocus = null;
  const FLOW = ['Проверьте почту', 'Подтверждение подписки', 'Гайд в письме', 'Рассылка только подписчикам'];
  function renderForm() {
    sheetBody.innerHTML = `<p class="pop__brand">Альфа-Бизнес</p>
      <h3 class="pop__t" id="sheetTitle">Сколько на самом деле зарабатывает ваш бизнес?</h3>
      <p class="pop__s">Получите бесплатный гайд по расчёту реальной прибыли на маркетплейсах</p>
      <div class="pop__f" aria-hidden="true">Email*</div>
      <div class="pop__f" aria-hidden="true">Имя (необязательно)</div>
      <button class="pop__c" type="button" role="checkbox" aria-checked="false">Согласен на обработку данных для отправки гайда</button>
      <button class="pop__c" type="button" role="checkbox" aria-checked="false">Согласен получать рассылки Альфа-Бизнеса</button>
      <button class="pop__btn" type="button" id="popGo" disabled>Получить бесплатный гайд</button>
      <p class="pop__fine">Демо: поля не принимают данные</p>`;
    const cs = [...sheetBody.querySelectorAll('.pop__c')], go = $('#popGo');
    cs.forEach(c => c.addEventListener('click', () => {
      c.setAttribute('aria-checked', c.getAttribute('aria-checked') !== 'true');
      go.disabled = cs[0].getAttribute('aria-checked') !== 'true';
    }));
    go.addEventListener('click', renderFlow);
  }
  function renderFlow() {
    sheetBody.innerHTML = `<h3 class="pop__t" id="sheetTitle">Что происходит после кнопки</h3><ol class="pop__flow">${FLOW.map(s => `<li>${s}</li>`).join('')}</ol><button class="pop__btn" type="button" data-close>Понятно</button>`;
    [...sheetBody.querySelectorAll('.pop__flow li')].forEach((li, i) => setTimeout(() => li.classList.add('is-on'), reduce ? 0 : 250 + i * 380));
    sheetBody.querySelector('[data-close]').addEventListener('click', closeSheet);
  }
  function openSheet() {
    lastFocus = document.activeElement;
    renderForm(); sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('is-open'));
    $('.sheet__x', sheet).focus();
    document.addEventListener('keydown', onKey);
  }
  function closeSheet() {
    sheet.classList.remove('is-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => { sheet.hidden = true; if (lastFocus) lastFocus.focus(); }, reduce ? 0 : 320);
  }
  function onKey(e) {
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Tab') {
      const f = [...sheet.querySelectorAll('button:not([disabled])')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  $('#popOpen').addEventListener('click', openSheet);
  sheet.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeSheet));

  /* ---------- 5. триггеры ---------- */
  const STAGES = [
    { n: '1', t: 'Осознание', s: [
      ['Новый контакт', 'Заполнил форму и отметил согласие', 'сразу', '«Подтвердите подписку на Альфа-Бизнес»', 'Приветственная серия стартует только после подтверждения'] ] },
    { n: '2', t: 'Поиск', s: [
      ['Новый подписчик', 'Подтвердил подписку', 'сразу, затем через 3 дня', 'Гайд, калькулятор или подборка из блога, затем «Оборот растёт. А прибыль?»', 'Второе письмо пропускаем, если маржа уже посчитана или заявка начата'],
      ['Участник вебинара', 'Зарегистрировался', 'сразу, за час до эфира, запись на следующий день', '«Вы зарегистрированы на вебинар для селлеров»', 'Отменил регистрацию'],
      ['Заинтересованный подписчик', 'Завершил расчёт и попросил прислать', 'сразу', '«Ваш расчёт по продажам на маркетплейсе»', 'Одно письмо на запрос, в письме только ссылка'] ] },
    { n: '3', t: 'Сравнение', s: [
      ['Тёплый подписчик', 'Вернулся к тарифам или второму счёту, заявку не начал', 'через 2 дня', '«Как попробовать второй счёт без переезда»', 'Начал заявку, запросил консультацию или открыл счёт'] ] },
    { n: '4', t: 'Открытие счёта', s: [
      ['Бросил заявку', 'Сохранил черновик и не отправил', 'через 24 часа', '«Продолжите заявку с того места, где остановились»', 'Заявку отправили, черновик удалён или истёк'],
      ['Ждёт решения', 'Изменился статус заявки', 'сразу', '«Заявка принята», «Нужно дополнить заявку» или «Ваш счёт открыт»', 'Одно письмо на каждый статус'] ] },
    { n: '5', t: 'Подключение', s: [
      ['Новый клиент', 'Счёт открыт', 'на следующий день', '«Как подключить счёт к Wildberries или Ozon»', 'Подключение уже завершено или счёт только для закупок'],
      ['Открыл и не пользуется', '7 дней без выплаты и операций', 'на 7-й день', '«Помочь с первым платежом или выплатой?»', 'Действие сделано или вопрос уже ведёт менеджер'] ] },
    { n: '6', t: 'Первый опыт', s: [
      ['Клиент активировался', 'Прошла первая целевая операция', 'через 3 дня', '«Как прошла первая выплата?»', 'Отправляем один раз'] ] },
    { n: '7', t: 'Кредит', s: [
      ['Действующий клиент', 'Появилось предложение по финансированию', 'в течение дня', '«Проверьте условия финансирования закупки»', 'Предложение устарело или клиент ответил'] ] },
    { n: '8', t: 'Лояльность', s: [
      ['Постоянный клиент', 'Операции два месяца подряд', 'после второго месяца', '«Приглашаем в Альфа Клуб селлеров»', 'Уже в клубе. Открытая жалоба откладывает письмо'],
      ['Участник клуба', 'Записался на разбор', 'сразу, за час, материалы на следующий день', '«Ваше место на разборе подтверждено»', 'Отменил запись'],
      ['Уход', '45 дней без операций у активного клиента', 'на 45-й день', '«Что мешает пользоваться счётом?»', 'Операции возобновились, просьба о помощи уходит менеджеру'] ] },
    { n: '↺', t: 'Реактивация', s: [
      ['Пропал до заявки', '30 дней без действий, заявки и счёта нет', 'на 30-й день', '«Что сейчас актуальнее для вашего бизнеса?»', 'Нет ответа – пауза в регулярной рассылке'] ] }
  ];
  const scen = $('#scen');
  tabs($('#stages'), STAGES, st => `<span class="stage__n">${st.n}</span><span class="stage__t">${st.t}</span><span class="stage__dots">${'<i></i>'.repeat(st.s.length)}</span>`, st => {
    scen.innerHTML = '';
    st.s.forEach((s, k) => {
      const c = h('article', 'scn', `<p class="scn__who">${s[0]}</p>
        <ol class="scn__chain">
          <li><span>Событие</span>${s[1]}</li>
          <li><span>Задержка</span>${s[2]}</li>
          <li class="scn__mail"><span>Письмо</span>${s[3]}</li>
          <li class="scn__stop"><span>Стоп</span>${s[4]}</li>
        </ol>`, scen);
      [...c.querySelectorAll('li')].forEach((li, j) => { li.style.transitionDelay = reduce ? '0ms' : (k * 120 + j * 110) + 'ms'; });
      requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('is-in')));
    });
  });

  /* ---------- 6. письма ---------- */
  const LETTERS = [
    ['Новый подписчик из popup', 'сразу после подтверждения', 'Ваш гайд: как считать реальную прибыль', 'Письмо собрано в Unisender, его макет ниже'],
    ['Начинающий селлер', 'второе письмо серии, через 3 дня', 'Начинаете продавать на WB или Ozon? Чек-лист первых шагов'],
    ['Считал в калькуляторе, ещё не клиент', 'раз в месяц', 'Что съело вашу маржу в прошлом месяце?'],
    ['Участник партнёрского вебинара', 'на следующий день после эфира', 'Запись вебинара и обещанные материалы'],
    ['Смотрел тарифы, клиент другого банка', 'через 2 дня, если нет заявки', 'Второй счёт без переезда: попробуйте на одной операции', 'Менять банк страшно: выплаты, реквизиты в кабинетах, привычные платежи. Поэтому переезжать не обязательно. Откройте второй счёт и проведите через него одну операцию, например оплату закупки. Выплаты с маркетплейса продолжат приходить туда же, куда и сейчас.'],
    ['Новый клиент', 'на следующий день после открытия', 'Как подключить счёт к Wildberries или Ozon'],
    ['Клиент перед распродажами', 'за 4–6 недель до сезона', 'Сезон близко: хватит ли денег на закупку?'],
    ['Постоянный клиент', 'после второго месяца операций', 'Приглашаем в Альфа Клуб селлеров', 'Вы уже два месяца работаете со счётом в Альфа-Бизнесе. Ближайший разбор: «Заказов больше, а денег на закупку не хватает». Участник приносит данные по одному товару, а вы уходите с шаблоном для своего. Участие бесплатное, рекламы в чате нет.'],
    ['Опытный селлер, закупает за рубежом', 'раз в месяц', 'Как оплатить поставщику в Китае без лишних посредников'],
    ['Неактивный подписчик', '30 дней без открытий', 'Что сейчас для вас актуальнее?']
  ];
  const inbox = $('#inbox');
  LETTERS.forEach((l, i) => {
    const li = h('li', 'mail', '', inbox);
    const b = h('button', 'mail__head', `<span class="mail__ava">${i + 1}</span><span class="mail__txt"><b>${l[2]}</b><small>${l[0]}</small></span><span class="mail__chev" aria-hidden="true">›</span>`, li);
    b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    const body = h('div', 'mail__body', `<div class="mail__in"><p><span>Когда:</span> ${l[1]}</p>${l[3] ? `<p class="mail__text">${l[3]}</p>` : ''}</div>`, li);
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      inbox.querySelectorAll('.mail__head').forEach(x => x.setAttribute('aria-expanded', 'false'));
      inbox.querySelectorAll('.mail').forEach(x => x.classList.remove('is-open'));
      b.setAttribute('aria-expanded', open); li.classList.toggle('is-open', open);
    });
  });
  inbox.querySelector('.mail__head').click();
  ['Шапка: логотип и рубрики «Калькулятор, Гайды, Вебинары»', 'Заголовок и главная кнопка «Скачать гайд» в первом экране', 'Что внутри гайда: маржа, выплаты, закупка к сезону', 'Второй призыв «Рассчитать прибыль»', 'О чём рассылка: не чаще двух раз в месяц', 'Футер: почему пришло письмо, отписка, политика данных']
    .forEach(t => h('li', '', t, $('#letterMarks')));

  /* ---------- 7. разрывы и HMW ---------- */
  const GAPS = [
    { a: 'Сравнение банков', b: 'Выбор второго счёта', d: 'На лендинге не видно, подходит ли второй счёт для закупок и какие операции останутся в текущем банке',
      q: ['понять, за какие операции он будет платить со вторым счётом?', 'увидеть, какие реквизиты, выплаты и платежи придётся менять?', 'проверить, подходит ли ему второй счёт для закупок, пока он сравнивает банки?'],
      lead: ['1.4', 'Опросник «Что поменяется у меня» с личным чек-листом', 3] },
    { a: 'Запрос гайда', b: 'Получение материала', d: 'После формы нет отдельной ветки для того, кто хочет только гайд без подписки',
      q: ['понять до отправки формы, чем гайд отличается от подписки?', 'увидеть понятный следующий шаг сразу после формы?', 'получить материал, если он ошибся в адресе или письмо не пришло?'],
      lead: ['2.4', 'Разные экраны благодарности для «только гайд» и «подписка»', 3] },
    { a: 'Расчёт маржи', b: 'Решение по результату', d: 'Селлер видит итог расчёта и не знает, какой шаг сделать дальше',
      q: ['понять, какая статья расходов сильнее всего повлияла на итог?', 'выбрать первое действие, если маржа ниже ожидаемой?', 'проверить, что изменится после смены цены или расходов?'],
      lead: ['3.4', 'Одна главная рекомендация при низкой марже', 2] },
    { a: 'Смена реквизитов', b: 'Первая выплата', d: 'Неясно, как проверить, куда придёт ближайшая выплата и когда звать на помощь',
      q: ['проверить реквизиты до первой выплаты на новый счёт?', 'понять, когда ждать выплату нормально, а когда искать причину?', 'быстро получить помощь, если выплата ушла по старым реквизитам?'],
      lead: ['4.3', 'Напоминание проверить реквизиты перед выплатой', 4] },
    { a: 'Интерес к клубу', b: 'Вступление', d: 'Клуб открыт для всех, но автоприглашение приходит только после двух месяцев операций',
      q: ['попробовать формат клуба без счёта?', 'получить приглашение тогда, когда клуб ему интересен?', 'перейти от открытого вебинара к первому разбору кейса?'],
      lead: ['5.4', 'Приглашение в клуб по сигналам интереса вместо таймера', 3] }
  ];
  const gapCard = $('#gapCard');
  tabs($('#gapNav'), GAPS, (g, i) => `<span>${i + 1}</span>`, (g, i) => {
    gapCard.innerHTML = `<div class="gap"><span class="gap__a">${g.a}</span><span class="gap__break" aria-label="разрыв"></span><span class="gap__a">${g.b}</span></div>
      <p class="gap__d">${g.d}</p>
      <p class="gap__lbl">Как мы можем помочь селлеру…</p>
      <ol class="hmw">${g.q.map((q, k) => `<li style="--d:${k}"><span>${i + 1}.${k + 1}</span>…${q}</li>`).join('')}</ol>
      <div class="vote"><span class="vote__lbl">Лидер голосования</span><b>${g.lead[0]} ${g.lead[1]}</b><span class="vote__dots" aria-label="${g.lead[2]} голоса из 5">${[0, 1, 2, 3, 4].map(k => `<i class="${k < g.lead[2] ? 'on' : ''}"></i>`).join('')}</span></div>`;
    swap(gapCard);
  });
  [...$('#gapNav').children].forEach((b, i) => b.setAttribute('aria-label', 'Разрыв ' + (i + 1) + ': ' + GAPS[i].a));

  /* ---------- 8. ICE и RICE ---------- */
  [['5', 'участников'], ['90', 'минут'], ['~90', 'стикеров'], ['45', 'гипотез']].forEach(([a, b]) => h('div', 'storm__c', `<b>${a}</b><span>${b}</span>`, $('#storm')));
  const TOP = [
    { id: '1.5', t: 'Схема «Остаётся в текущем банке / Переходит на второй счёт» на лендинге', ice: 176, rice: 7.33, place: 1, hrs: 12, f: 1 },
    { id: '4.3', t: 'Напоминание за 1–2 дня до выплаты проверить новый счёт в кабинете', ice: 360, rice: 6.0, place: 2, hrs: 30, f: 2 },
    { id: '1.7', t: 'Блок «Второй счёт подойдёт вам, если…» с 4 признаками', ice: 159, rice: 9.94, place: 3, hrs: 8, f: 1 },
    { id: '5.5', t: 'Кнопка «Хочу в клуб» в каждом письме', ice: 138, rice: 11.5, place: 4, hrs: 6, f: 3 },
    { id: '4.1', t: 'Чек-лист со скриншотами кабинетов WB и Ozon', ice: 208, rice: 6.5, place: 5, hrs: 16 },
    { id: '2.4', t: 'Разные экраны благодарности для «только гайд» и «подписка»', ice: 124, rice: 7.75, place: 6, hrs: 8 },
    { id: '5.7', t: 'Ссылка-приглашение в клуб на 7 дней в конце вебинара', ice: 112, rice: 14, place: 7, hrs: 4 },
    { id: '4.4', t: 'Шкала сроков: график выплат, проверка реквизитов, зачисление', ice: 126, rice: 5.25, place: 8, hrs: 12 },
    { id: '2.5', t: 'Кнопка калькулятора маржи на экране благодарности', ice: 100, rice: 12.5, place: 9, hrs: 4 },
    { id: '1.4', t: 'Опросник «Что поменяется у меня» с личным чек-листом', ice: 250, rice: 2.5, place: 10, hrs: 50 }
  ];
  const sc = $('#scatter'), ox = 40, oy = 220, pw = 285, ph = 190;
  const X = v => ox + pw * v / 400, Y = v => oy - ph * v / 15;
  [0, 100, 200, 300, 400].forEach(v => { svg('line', { x1: X(v), x2: X(v), y1: oy, y2: oy - ph, class: 'grid' }, sc); svg('text', { x: X(v), y: oy + 16, 'text-anchor': 'middle', class: 'ax' }, sc).textContent = v; });
  [0, 5, 10, 15].forEach(v => { svg('line', { x1: ox, x2: ox + pw, y1: Y(v), y2: Y(v), class: 'grid' }, sc); svg('text', { x: ox - 8, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax' }, sc).textContent = v; });
  svg('text', { x: ox + pw, y: oy + 34, 'text-anchor': 'end', class: 'ax ax--t' }, sc).textContent = 'ICE, тыс. ₽ →';
  svg('text', { x: 6, y: 14, class: 'ax ax--t' }, sc).textContent = '↑ RICE';
  const iceCard = $('#iceCard');
  const pts = TOP.map((p, i) => {
    const g = svg('g', { class: 'pt' + (p.f ? ' pt--f' : ''), tabindex: 0, role: 'button', 'aria-label': `Гипотеза ${p.id}, место ${p.place}` }, sc);
    g.style.setProperty('--d', (i * 70) + 'ms');
    svg('circle', { cx: X(p.ice), cy: Y(p.rice), r: p.f ? 8 : 6 }, g);
    svg('text', { x: X(p.ice) + 11, y: Y(p.rice) + 4, class: 'pt__l' }, g).textContent = p.id;
    const go = () => pickPt(i);
    g.addEventListener('click', go);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return g;
  });
  function pickPt(i) {
    const p = TOP[i];
    pts.forEach((g, j) => g.classList.toggle('is-on', i === j));
    rankLis.forEach(li => li.classList.toggle('is-on', li.dataset.id === p.id));
    iceCard.innerHTML = `<span class="tag">Место ${p.place}${p.f ? ', вошла в фичу ' + p.f : ''}</span><h3>${p.id} ${p.t}</h3>
      <div class="kv"><span><b>${p.ice}</b>ICE</span><span><b>${num(p.rice)}</b>RICE</span><span><b>${p.hrs} ч</b>на проверку</span></div>`;
    swap(iceCard);
  }
  const rank = $('#rank');
  const rankLis = TOP.map((p, i) => {
    const li = h('li', 'rk', `<button type="button"><span class="rk__p"></span><span class="rk__t"><b>${p.id}</b> ${p.t}</span><span class="rk__v"></span></button>`, rank);
    li.dataset.id = p.id;
    $('button', li).addEventListener('click', () => pickPt(i));
    return li;
  });
  function sortRank(k) {
    const first = new Map(rankLis.map(li => [li, li.getBoundingClientRect().top]));
    const order = [...TOP].sort((a, b) => k === 'place' ? a.place - b.place : b[k] - a[k]);
    order.forEach((p, i) => {
      const li = rankLis[TOP.indexOf(p)];
      $('.rk__p', li).textContent = i + 1;
      $('.rk__v', li).textContent = k === 'place' ? `${p.ice} / ${num(p.rice)}` : k === 'ice' ? p.ice : num(p.rice);
      rank.appendChild(li);
    });
    if (reduce) return;
    rankLis.forEach(li => {
      const dy = first.get(li) - li.getBoundingClientRect().top;
      if (!dy) return;
      li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  tabs($('#sortSeg'), ['place', 'ice', 'rice'], k => ({ place: 'Итог', ice: 'ICE', rice: 'RICE' })[k], k => sortRank(k));
  pickPt(0);

  const HADI = [
    ['H', 'Гипотеза', 'Если показать на лендинге схему «Остаётся в текущем банке / Переходит на второй счёт», конверсия в заявку вырастет на 10%: селлер увидит, что переносить всё сразу не нужно'],
    ['A', 'Действия', 'Собрать операции для двух колонок, написать текст, нарисовать и сверстать блок, настроить A/B-тест. 12 часов: маркетолог, копирайтер, дизайнер, верстальщик, аналитик'],
    ['D', 'Данные', 'Посетители и заявки в группах A и B, конверсия каждой группы, прирост, доля доскролливших до блока'],
    ['I', 'Вывод', 'Гипотеза проверена, если в каждой группе не меньше 1000 посетителей, и подтверждена, если конверсия группы B выше на 10% и больше']
  ];
  const hadiCard = $('#hadiCard');
  tabs($('#hadi'), HADI, x => x[0], x => { hadiCard.innerHTML = `<span class="tag">${x[1]}</span><p class="hadi__t">${x[2]}</p>`; swap(hadiCard); });

  /* ---------- 9. Кано ---------- */
  const FEATS = [
    { t: 'Подойдёт ли вам второй счёт', img: '/img/kano_f1.webp', w: 527, hh: 730, d: 'Четыре признака, по которым селлер узнаёт себя, и схема: что остаётся в текущем банке, что уходит на второй счёт', gap: 'Разрыв 1', hyp: '1.5 и 1.7' },
    { t: 'Проверьте реквизиты перед выплатой', img: '/img/kano_f2.webp', w: 539, hh: 722, d: 'За 1–2 дня до выплаты письмо и push: проверить, что в кабинете WB или Ozon указан новый счёт', gap: 'Разрыв 4', hyp: '4.3' },
    { t: 'Кнопка «Хочу в клуб»', img: '/img/kano_f3.webp', w: 517, hh: 772, d: 'Нажал в письме и получил приглашение в клуб, даже без счёта в Альфе', gap: 'Разрыв 5', hyp: '5.5' }
  ];
  const featCard = $('#featCard');
  tabs($('#featSeg'), FEATS, (f, i) => 'Фича ' + (i + 1), f => {
    featCard.innerHTML = `<div class="feat__txt"><h3>${f.t}</h3><p>${f.d}</p><p class="feat__meta">${f.gap}, гипотеза ${f.hyp}</p></div>
      <img class="feat__img" src="${f.img}" width="${f.w}" height="${f.hh}" loading="lazy" alt="Вопрос опроса Кано про фичу «${f.t}» с макетом">`;
    swap(featCard);
  });
  const ANS = ['Нравится', 'Так и должно быть', 'Всё равно', 'Могу смириться', 'Не нравится'];
  const KM = [['Q', 'A', 'A', 'A', 'O'], ['R', 'I', 'I', 'I', 'M'], ['R', 'I', 'I', 'I', 'M'], ['R', 'I', 'I', 'I', 'M'], ['R', 'R', 'R', 'R', 'Q']];
  const KC = {
    A: ['Привлекательная', 'Радует, когда есть, и никого не расстраивает, когда её нет'],
    O: ['Одномерная', 'Чем лучше сделана, тем довольнее селлер'],
    M: ['Обязательная', 'Её ждут по умолчанию, без неё селлер недоволен'],
    I: ['Безразличная', 'Селлеру всё равно, есть она или нет'],
    R: ['Обратная', 'Фича мешает, лучше её убрать'],
    Q: ['Сомнительный ответ', 'Ответы противоречат друг другу, такую анкету не считаем']
  };
  let ky = 0, kn = 4;
  const kRes = $('#kRes');
  const radio = (root, set) => ANS.map((a, i) => {
    const b = h('button', 'kq__o', a, root);
    b.type = 'button'; b.setAttribute('role', 'radio');
    b.addEventListener('click', () => set(i));
    return b;
  });
  const yb = radio($('#kYes'), i => { ky = i; kano(); });
  const nb = radio($('#kNo'), i => { kn = i; kano(); });
  function kano() {
    yb.forEach((b, i) => b.setAttribute('aria-checked', i === ky));
    nb.forEach((b, i) => b.setAttribute('aria-checked', i === kn));
    const c = KM[ky][kn];
    kRes.innerHTML = `<span class="kres__l kres__l--${c}">${c}</span><span><b>${KC[c][0]}</b>${KC[c][1]}</span>`;
    swap(kRes);
  }
  kano();

  /* ---------- навигация и появление ---------- */
  const chips = [...document.querySelectorAll('.nav__chip')];
  const secs = chips.map(c => document.querySelector(c.getAttribute('href')));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const i = secs.indexOf(e.target);
      chips.forEach((c, j) => c.setAttribute('aria-current', i === j));
      chips[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(s => s && io.observe(s));

    const rise = document.querySelectorAll('.sec h2, .panel, .funnel, .mix, .reasons, .shares, .days, .weeks, .flow, .formula, .stages, .inbox, .letter, .gapnav, .storm, .chart, .rank, .hadi, .feat, .kq');
    rise.forEach(el => el.classList.add('rise'));
    const io2 = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.classList.contains('mix')) drawMix();
      if (e.target.classList.contains('chart')) sc.classList.add('is-in');
      io2.unobserve(e.target);
    }), { threshold: .15 });
    rise.forEach(el => io2.observe(el));
  } else { drawMix(); sc.classList.add('is-in'); }
})();
