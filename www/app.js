import * as C from './core.js';
import { startWave } from './wave.js';

const KEY = 'sebe-v1', app = document.getElementById('app');
const native = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
let memory = null, state = load(), view = { name: state.started ? 'goals' : 'welcome' };

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? C.parseBackup(raw) : C.emptyState(); }
  catch { return C.emptyState(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ data: state })); memory = null; }
  catch { memory = 'Браузер не даёт сохранять данные: после закрытия они пропадут.'; }
  syncNotifications();
}
// В установленном приложении уведомления ставит сам телефон. В тексте нет целей и сумм.
let queue = Promise.resolve();
function syncNotifications() {
  if (!native) return;
  queue = queue.then(async () => {
    const api = native.LocalNotifications;
    const { notifications } = await api.getPending();
    if (notifications.length) await api.cancel({ notifications });
    const dates = C.upcoming(state);
    if (!dates.length) return;
    let { display } = await api.checkPermissions();
    if (display !== 'granted') ({ display } = await api.requestPermissions());
    if (display !== 'granted') return;
    await api.schedule({ notifications: dates.map((at, i) => ({ id: i + 1, title: 'Сначала себе', body: C.quip(at), schedule: { at, allowWhileIdle: true } })) });
  }).catch(e => console.warn('notifications', e));
}
const esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const go = (name, extra = {}) => { if (!['card', 'pick', 'amount', 'confirm'].includes(name)) fromCard = null; view = { name, ...extra }; render(); scrollTo(0, 0); };

const btn = (label, act, kind = 'primary', arg = '') => `<button type="button" class="btn ${kind}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;
const chip = (label, act, arg) => btn(label, act, 'chip', arg);
const title = (t, sub = '') => `<h1>${t}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}`;
const back = (to, arg = '') => `<button type="button" class="back" data-act="go" data-arg="${to}" data-id="${arg}">‹ Назад</button>`;
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  goal: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>', bars: '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
  gear: '<circle cx="12" cy="12" r="3.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
};
const icon = g => `<img class="obj" src="art/${C.picture(g)}.png" alt="">`;
const date = day => day.split('-').reverse().join('.');
const plain = k => C.groupDigits(String(k / 100).replace('.', ','));
const brand = '<p class="brand">Сначала себе</p>';
// Карточка заполняется слева направо по мере накопления.
const goalRow = (g, i) => `<button type="button" class="goal t${i % 3}" data-act="open" data-arg="${g.id}"><i class="fill" style="width:${C.percent(g)}%"></i><span class="name">${icon(g)}<span>${esc(g.name)}${g.status === 'completed' ? ' ✓' : ''}</span></span><b class="pct">${C.percent(g)}%</b><span class="sum">${C.currency(g.balance)} из ${C.currency(g.target)}</span>${state.deposits.some(d => d.goalId === g.id && d.day === C.dayOf()) ? `<span class="today">Сегодня +${C.currency(state.deposits.filter(d => d.goalId === g.id && d.day === C.dayOf()).reduce((a, d) => a + d.amount, 0))}</span>` : ''}</button>`;
const bar = g => `<div class="bar" role="progressbar" aria-valuenow="${C.percent(g)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${C.percent(g)}%"></i></div>`;
const form = (act, label, placeholder, cta, mode = 'decimal', value = '', extra = '') => `<form data-form="${act}">
  <label>${label}<input name="v" inputmode="${mode}" placeholder="${placeholder}" value="${esc(value)}" autocomplete="off" maxlength="60" required></label>${extra}
  <p class="error" role="alert">${view.error || ''}</p><button class="btn primary">${cta}</button></form>`;
const tabs = on => `<nav class="tabs">${[['goals', 'Цели', 'goal'], ['progress', 'Прогресс', 'bars'], ['settings', 'Настройки', 'gear']].map(([k, l, i]) => `<button type="button" data-act="go" data-arg="${k}" class="${on === k ? 'on' : ''}">${svg(ICONS[i])}${l}</button>`).join('')}</nav>`;
const today = (now = new Date()) => Math.floor(now.getTime() / 86_400_000) % C.THOUGHTS.length;
const lines = i => C.THOUGHTS[i].map((l, k) => `<span style="animation-delay:${k * .14}s">${esc(l)}</span>`).join('');
// Доля накопленного по всем целям: на эту высоту поднимается волна.
const share = (total = C.totalSaved(state)) => Math.min(1, total / (C.shownGoals(state).reduce((a, g) => a + g.target, 0) || 1));
// Взнос начат с карточки — после подтверждения возвращаемся на неё.
let fromCard = null;

function calendar(now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth();
  const first = (new Date(y, m, 1).getDay() || 7) - 1, days = new Date(y, m + 1, 0).getDate();
  const paid = new Set(state.deposits.map(d => d.day));
  let cells = '<span></span>'.repeat(first);
  for (let d = 1; d <= days; d++) {
    const date = new Date(y, m, d), key = C.dayOf(date);
    const planned = state.reminder && state.reminder.freq !== 'daily' && key >= C.dayOf(now) && C.reminderDay(state.reminder, date);
    const cls = [paid.has(key) && 'paid', key === C.dayOf(now) && 'today', planned && 'planned'].filter(Boolean).join(' ');
    cells += `<span class="${cls}"${paid.has(key) ? ' title="есть взнос"' : ''}>${d}</span>`;
  }
  const month = now.toLocaleDateString('ru-RU', { month: 'long' });
  return `<section class="cal"><h2>${month[0].toUpperCase() + month.slice(1)} ${y}</h2><div class="week">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(x => `<b>${x}</b>`).join('')}</div><div class="days">${cells}</div></section>`;
}

// В браузере телефон напомнит только через свой календарь — говорим об этом сразу.
const calendarPrompt = () => `<section class="summary"><p class="name">Напоминания: ${C.scheduleText(state.reminder)}</p>${native ? '' : `<p class="sub">Чтобы телефон напомнил вам, добавьте событие в календарь. Если позже измените график, удалите прежнее событие.</p>${btn('Добавить в календарь', 'ics', 'primary')}`}</section>`;

const SCREENS = {
  welcome: () => `<div class="welcome"><h1 class="hero">Сначала<br>себе.</h1>
    <p class="lead">На что вам давно хочется отложить?</p>
    <p>Вы переводите деньги себе сами. Здесь можно записывать взносы и видеть, сколько осталось.</p>
    <div class="grow"></div>
    <p class="note">Банк и данные карты не нужны. Цели и взносы хранятся только на этом устройстве. ${C.DISCLAIMER}</p>
    ${btn('Выбрать цель', 'start')}${btn('У меня уже есть цели в боте', 'go', 'text', 'bot')}</div>`,

  newGoal: () => {
    const used = C.ownGoals(state).length;
    return `${state.goals.length ? back('goals') : ''}${title('На что будем копить?', 'Напишите свою цель или выберите готовую.')}
    <section class="own"><h2>Своя цель</h2><p class="sub">Своих целей ${used} из ${C.OWN_LIMIT}</p>
    ${used < C.OWN_LIMIT ? form('goalName', 'Напишите свою цель', 'Например, ремонт кухни', 'Дальше', 'text') : '<p class="sub">Все пять мест заняты. Чтобы добавить новую, удалите одну из своих целей или выберите готовую.</p>'}</section>
    <h2>Готовые цели</h2><div class="tiles">${C.TEMPLATES.map(t => `<button type="button" data-act="template" data-arg="${t}">${icon({ name: t })}<span>${t}</span></button>`).join('')}</div>`;
  },

  target: () => `${back('newGoal')}${title('Какая нужна сумма?', `<b>${esc(view.goalName)}</b>${view.goalName === 'Подушка безопасности' ? '<br>Подсказка: подушка — это ваши обязательные расходы за 3 месяца: жильё, еда, транспорт, кредиты, связь.' : ''}`)}
    ${form('target', 'Сколько нужно, ₽', '50 000', 'Создать цель', 'decimal', '', '<label>Сколько уже есть, ₽ (если есть)<input name="start" inputmode="decimal" placeholder="0" autocomplete="off"></label>')}`,

  plan: () => `${view.edit ? back('goal', view.id) : ''}${title('Сколько вам удобно откладывать?', 'Даже небольшая сумма работает, если откладывать регулярно.')}
    <div class="chips">${C.PLAN_OPTIONS.map((p, i) => chip(p[0], 'planOption', i)).join('')}${chip('Когда получится', 'planAny')}</div>
    <form data-form="plan"><label>Другая сумма, ₽<input name="v" inputmode="decimal" placeholder="2 000" autocomplete="off" required></label>
    <fieldset><legend>Как часто</legend><label class="radio"><input type="radio" name="freq" value="weekly" checked> Каждую неделю</label><label class="radio"><input type="radio" name="freq" value="monthly"> Раз в месяц</label></fieldset>
    <p class="error" role="alert">${view.error || ''}</p><button class="btn primary">Сохранить план</button></form>`,

  reminder: () => {
    const r = view.draft;
    const opt = (k, v, label, on) => `<button type="button" class="btn chip ${on ? 'on' : ''}" data-act="draft" data-arg="${k}:${v}" aria-pressed="${on}">${label}</button>`;
    return `${view.onboarding ? '' : back('settings')}${title('Когда напоминать?', view.onboarding ? native ? 'Время — по часам вашего телефона.' : 'Время — по часам вашего телефона. Напоминать будет календарь: событие добавите на следующем шаге.' : (state.reminder ? 'Сейчас: ' + C.scheduleText(state.reminder) + '.' : 'Сейчас выключены.'))}
    <div class="chips">${opt('freq', 'daily', 'Каждый день', r.freq === 'daily')}${opt('freq', 'weekly', 'Раз в неделю', r.freq === 'weekly')}${opt('freq', 'monthly', 'Раз в месяц', r.freq === 'monthly')}</div>
    ${r.freq === 'weekly' ? `<h2>День недели</h2><div class="chips">${C.WEEKDAYS.map((d, i) => opt('weekday', i + 1, d, r.weekday === i + 1)).join('')}</div>` : ''}
    <form data-form="reminder">
    ${r.freq === 'monthly' ? `<label>Числа месяца — можно несколько, аванс и зарплата<input name="days" value="${esc(r.daysText)}" placeholder="5 и 20" required></label>` : ''}
    <label>Время<input type="time" name="time" value="${r.time}" required></label>
    <p class="error" role="alert">${view.error || ''}</p><button class="btn primary">Сохранить расписание</button></form>
    ${btn(view.onboarding ? 'Не напоминать' : 'Выключить напоминания', 'noReminder', 'text')}`;
  },

  ready: () => {
    const g = C.goalById(state, view.id);
    return `${title('Цель создана', C.projection(g) || 'Без жёсткого графика — тоже ок. После первых взносов посчитаю, когда вы дойдёте до цели.')}
    ${goalCard(g)}
    ${state.reminder ? calendarPrompt() : ''}
    <p class="note">Совет, который работает лучше любых напоминаний: настройте в своём банке автоперевод на отдельный счёт в день зарплаты. Тогда «сначала себе» будет происходить само.</p>
    <p class="sub">Уже отложили сегодня?</p>${btn('Записать первый взнос', 'deposit', 'primary', g.id)}${btn('Позже', 'go', 'text', 'goals')}`;
  },

  reminderSaved: () => `${back('settings')}${title('Расписание сохранено')}${calendarPrompt()}${btn('Готово', 'go', 'text', 'settings')}`,

  goals: () => {
    const total = C.totalSaved(state), old = C.archivedGoals(state).length;
    const archiveLink = old ? btn(`Архив: ${old}`, 'go', 'text', 'archive') : '';
    if (!C.shownGoals(state).length) return `${title('Пока нет целей', 'Начнём с одной?')}${btn(old ? 'Добавить цель' : 'Создать первую цель', 'go', 'primary', 'newGoal')}${archiveLink}${tabs('goals')}`;
    const due = C.dueToday(state);
    const ym = C.dayOf().slice(0, 7);
    const month = state.deposits.filter(d => d.day.startsWith(ym)).reduce((a, d) => a + d.amount, 0);
    const inMonth = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'][new Date().getMonth()];
    return `<header>${brand}<p class="sub">Уже отложено для себя</p><p class="total">${C.currency(total)}</p>${month ? `<p class="pill">+${C.currency(month)} в ${inMonth}</p>` : ''}</header>
    ${due ? `<section class="due"><p>Сегодня вы хотели отложить деньги. Удобно сейчас?</p>${btn('Записать взнос', 'deposit', 'primary', '')}${btn('Пропустить', 'skip', 'text')}</section>` : ''}
    <button type="button" class="thought" data-act="go" data-arg="card"><span>Мысль дня</span>${esc(C.THOUGHTS[today()].join(' '))}</button>
    <div class="head"><div><h2>Мои цели</h2><p class="sub">своих целей ${C.ownGoals(state).length} из ${C.OWN_LIMIT}</p></div><button type="button" class="plus" data-act="go" data-arg="newGoal" aria-label="Добавить проект или цель">+</button></div>
    ${C.shownGoals(state).map(goalRow).join('')}
    ${C.activeGoals(state).length ? (due ? '' : btn('+ Записать взнос', 'deposit', 'primary', '')) : '<p class="sub">Все ваши цели достигнуты. Поставим следующую?</p>'}
    ${archiveLink}${calendar()}${tabs('goals')}`;
  },

  pick: () => `${back('goals')}${title('Куда записать взнос?')}${C.activeGoals(state).map(g => btn(`${esc(g.name)} · ${C.percent(g)}%`, 'deposit', 'secondary', g.id)).join('')}`,

  amount: () => {
    const g = C.goalById(state, view.id);
    return `${back('goals')}${title('Сколько отложили?', `Цель: <b>${esc(g.name)}</b>`)}
    ${g.planAmount ? btn(`${C.currency(g.planAmount)} — по плану`, 'confirm', 'secondary', g.planAmount) : ''}
    ${form('amount', 'Сумма, ₽', '300', 'Дальше')}${btn('Позже', 'go', 'text', 'goals')}`;
  },

  confirm: () => {
    const g = C.goalById(state, view.id);
    return `${title(`Записать ${C.currency(view.amount)}?`, `Цель: <b>${esc(g.name)}</b><br>Дата: сегодня`)}
    ${btn('Записать', 'save')}${btn('Изменить', 'deposit', 'secondary', g.id)}${btn('Отмена', 'go', 'text', 'goals')}`;
  },

  done: () => {
    const g = C.goalById(state, view.id);
    return `${title('Взнос записан', `${C.currency(view.amount)} на цель <b>${esc(g.name)}</b>`)}
    ${g.status === 'completed' || view.milestone ? `<p class="cheer">${g.status === 'completed' ? 'Цель достигнута. Поздравляю!' : view.milestone}</p>` : ''}
    ${goalCard(g)}${btn('Готово', 'go', 'primary', 'goals')}${btn('Отменить этот взнос', 'undo', 'text')}`;
  },

  goal: () => {
    const g = C.goalById(state, view.id);
    const list = [...state.deposits.map(d => ({ ...d, sign: '+' })), ...state.withdrawals.map(d => ({ ...d, sign: '−' }))]
      .filter(d => d.goalId === g.id).sort((x, y) => y.day.localeCompare(x.day) || y.id - x.id);
    const undo = C.undoable(state);
    const rows = list.map(d => `<li><button type="button" data-act="entry" data-arg="${d.id}"><span>${date(d.day)}${d.sign === '−' ? ' · расход' : ''}</span><b>${d.sign === '−' ? '−' : ''}${C.currency(d.amount)}</b><em>›</em></button></li>`).join('')
      + (g.start ? `<li><button type="button" data-act="go" data-arg="start"><span>Было на старте</span><b>${C.currency(g.start)}</b><em>›</em></button></li>` : '');
    return `${back(g.archived ? 'archive' : 'goals')}<div class="badge">${icon(g)}</div>${title(esc(g.name), g.archived ? 'В архиве' : g.status === 'completed' ? 'Цель достигнута' : 'План: ' + C.planText(g))}
    ${goalCard(g)}${!g.archived && C.projection(g) ? `<p class="note">${C.projection(g)}</p>` : ''}
    <p class="error" role="alert">${view.error || ''}</p>
    ${g.archived ? btn('Вернуть из архива', 'unarchive', 'primary', g.id)
      : (g.status === 'active' ? btn('Записать взнос', 'deposit', 'primary', g.id) : btn('Убрать в архив', 'archive', 'primary', g.id))
      + (g.balance ? btn('Взять из накоплений', 'go', 'secondary', 'spend') : '')
      + (g.status === 'active' ? btn('Настроить план', 'editPlan', 'secondary', g.id) : '')
      + btn('Изменить название', 'go', 'secondary', 'rename') + btn('Изменить сумму цели', 'go', 'secondary', 'editTarget')
      + (g.start ? '' : btn('Указать, сколько уже было', 'go', 'secondary', 'start'))
      + (g.status === 'active' ? btn('Убрать в архив', 'archive', 'secondary', g.id) : '')}
    <h2>История</h2>${rows ? `<ul class="list entries">${rows}</ul><p class="sub">Нажмите на запись, чтобы исправить сумму или дату.</p>` : '<p class="sub">Записей пока нет.</p>'}
    ${!g.archived && undo && undo.goalId === g.id ? btn('Отменить последний взнос', 'undo', 'text') : ''}
    ${btn('Удалить цель', 'go', 'danger', 'deleteGoal')}`;
  },

  spend: () => {
    const g = C.goalById(state, view.id);
    return `${back('goal', g.id)}${title('Сколько вы взяли?', `<b>${esc(g.name)}</b><br>Сейчас отложено ${C.currency(g.balance)}. Прошлые взносы останутся в истории.`)}${form('spend', 'Сумма, ₽', '3 000', 'Записать расход')}`;
  },

  start: () => {
    const g = C.goalById(state, view.id);
    return `${back('goal', g.id)}${title('Сколько уже было?', `<b>${esc(g.name)}</b><br>Деньги, отложенные до того, как вы начали записывать взносы здесь.`)}${form('start', 'Сумма, ₽', '0', 'Сохранить', 'decimal', g.start ? plain(g.start) : '')}`;
  },

  entry: () => {
    const e = C.entryById(state, view.entry), g = C.goalById(state, e.goalId);
    const what = C.isSpending(state, e.id) ? 'расход' : 'взнос';
    return `${back('goal', g.id)}${title(`Исправить ${what}`, `<b>${esc(g.name)}</b>`)}
    <form data-form="entry"><label>Сумма, ₽<input name="v" inputmode="decimal" value="${plain(e.amount)}" autocomplete="off" required></label>
    <label>Дата<input type="date" name="day" value="${e.day}" max="${C.dayOf()}" required></label>
    <p class="error" role="alert">${view.error || ''}</p><button class="btn primary">Сохранить</button></form>
    ${btn(view.sure ? 'Да, удалить запись' : 'Удалить запись', view.sure ? 'doDeleteEntry' : 'askDeleteEntry', 'danger', e.id)}`;
  },

  archive: () => `${back('goals')}${title('Архив', 'Эти цели не входят в «Уже отложено», история сохранена.')}${C.archivedGoals(state).map(goalRow).join('') || '<p class="sub">В архиве пусто.</p>'}`,

  rename: () => {
    const g = C.goalById(state, view.id);
    return `${back('goal', g.id)}${title('Как назвать?')}${form('rename', 'Название', 'До 60 символов', 'Сохранить', 'text', g.name)}`;
  },

  editTarget: () => {
    const g = C.goalById(state, view.id);
    return `${back('goal', g.id)}${title('Новая сумма цели', `<b>${esc(g.name)}</b><br>Сейчас ${C.currency(g.target)}`)}${form('editTarget', 'Сумма, ₽', '50 000', 'Сохранить')}`;
  },

  deleteGoal: () => {
    const g = C.goalById(state, view.id);
    return `${title('Удалить цель?', `<b>${esc(g.name)}</b><br>Удалятся цель и все её взносы (${C.currency(g.balance)}). Это нельзя отменить. Сами деньги остаются у вас — удалится только запись в приложении.`)}
    ${g.archived ? '' : btn('Убрать в архив, историю сохранить', 'archive', 'secondary', g.id)}${btn('Да, удалить цель', 'doDeleteGoal', 'danger', g.id)}${btn('Оставить', 'open', 'primary', g.id)}`;
  },

  progress: () => {
    const months = C.monthly(state), max = Math.max(...months.map(m => m.sum));
    const total = C.totalSaved(state), streak = C.streakWeeks(state);
    return `${title('Ваш прогресс')}<p class="big">${C.currency(total)}</p>
    ${streak >= 2 ? `<p class="cheer">Серия: ${streak} ${C.weeksWord(streak)} подряд со взносом</p>` : ''}
    <h2>Взносы по месяцам</h2>${max ? `<ul class="chart">${months.map(m => `<li><span>${m.label}</span><i style="--w:${m.sum / max}"></i><b>${m.sum ? C.currency(m.sum) : '—'}</b></li>`).join('')}</ul>` : `<p class="sub">${total ? 'За последние шесть месяцев взносов не было.' : 'После первого взноса здесь появится график.'}</p>`}
    ${C.shownGoals(state).map(g => {
      const pace = C.weeklyPace(state, g.id);
      const has = state.deposits.some(d => d.goalId === g.id);
      const note = g.status === 'completed' ? 'Цель достигнута' : pace ? `Темп: около ${C.currency(pace)} в неделю. ${C.forecast(g, pace)}` : has ? 'За последние 8 недель новых взносов не было.' : 'Взносов в эту цель пока нет.';
      return `<section class="pace"><h3>${esc(g.name)}</h3>${bar(g)}<p class="sub">${note}</p></section>`;
    }).join('')}${tabs('progress')}`;
  },

  settings: () => `${title('Настройки')}
    ${btn(`Напоминания: ${state.reminder ? C.scheduleText(state.reminder) : 'выключены'}`, 'editReminder', 'row')}
    ${native ? '' : (state.reminder ? btn('Добавить напоминание в календарь телефона', 'ics', 'row') : '') + '<p class="note">Пока приложение открывается через браузер, оно не может само присылать уведомления, когда закрыто. Событие в календаре телефона это заменяет. Если изменили расписание, удалите старые события и добавьте заново.</p>'}
    ${native ? '' : btn('Как установить на телефон', 'go', 'row', 'install')}
    ${btn('Как пользоваться', 'go', 'row', 'help')}
    ${btn('Мои данные', 'go', 'row', 'data')}${tabs('settings')}`,

  card: () => {
    const i = view.thought ?? today(), after = view.after, total = C.totalSaved(state);
    const active = C.activeGoals(state), one = active.length === 1 ? active[0] : null;
    const g = after && C.goalById(state, after.id);
    const action = !active.length ? btn('Поставить цель', 'go', 'primary', 'newGoal')
      : btn(one?.planAmount ? `Отложить себе ${C.currency(one.planAmount)}` : after ? 'Отложить ещё' : 'Отложить себе', 'fromCard', 'primary');
    return `${back('goals')}<section class="mind">
      <canvas aria-hidden="true"></canvas>
      <p class="label">Мысль дня</p>
      <div class="saved">${total || after ? `<span>${after ? `+${C.currency(after.amount)} · ${esc(g.name)}` : 'уже отложено'}</span><b id="total">${C.currency(total)}</b>` : ''}</div>
      <button type="button" class="quote" data-act="nextThought" aria-label="Следующая мысль">${lines(i)}</button>
      ${after && (g.status === 'completed' || after.milestone) ? `<p class="cheer">${g.status === 'completed' ? 'Цель достигнута. Поздравляю!' : after.milestone}</p>` : ''}
      <div class="act">${action}</div>
      <p class="label brandline">Сначала себе</p>
    </section>${after && C.undoable(state) ? btn('Отменить этот взнос', 'undo', 'text') : ''}`;
  },

  install: () => `${back('settings')}${title('Как установить', 'Значок появится на экране телефона, как у обычного приложения.')}
    <h2>iPhone</h2><ol class="how"><li><span>Откройте приложение в браузере <b>Safari</b></span></li><li><span>Нажмите кнопку <b>Поделиться</b> ${svg('<path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>')}</span></li><li><span>Выберите <b>На экран Домой</b></span></li></ol>
    <h2>Android</h2><ol class="how"><li><span>Откройте приложение в браузере <b>Chrome</b></span></li><li><span>Нажмите меню <b>⋮</b></span></li><li><span>Выберите <b>Установить приложение</b></span></li></ol>
    <p class="note">Данные остаются на устройстве. Время от времени сохраняйте копию в разделе <b>Мои данные</b>.</p>`,

  help: () => `${back('settings')}${title('Как пользоваться')}
    <p><b>Записать взнос</b> — перевели деньги себе, отметьте здесь. Ошиблись — в тот же день отмените последний взнос.</p>
    <p><b>Цели</b> — можно вести несколько сразу, менять сумму и план. Достигнутую или ненужную уберите в архив: история сохранится.</p>
    <p><b>Расход</b> — взяли часть денег, нажмите в цели «Взять из накоплений».</p>
    <p><b>Исправить запись</b> — нажмите на неё в истории цели.</p>
    <p><b>Прогресс</b> — взносы по месяцам, ваш темп и когда вы дойдёте до цели.</p>
    <p class="note">Приложение не видит ваш банк и не переводит деньги. Переводите их сами — лучше на отдельный счёт или в копилку. ${C.DISCLAIMER}</p>`,

  data: () => `${back('settings')}${title('Мои данные', `Целей: ${state.goals.length}, взносов: ${state.deposits.length}, расходов: ${state.withdrawals.length}. Всё хранится только на этом устройстве, без имени, телефона и банковских данных.`)}
    ${btn('Перенести из бота', 'go', 'secondary', 'bot')}
    ${btn('Сохранить копию в файл', 'export', 'secondary')}
    <label class="btn secondary">Восстановить из файла<input type="file" id="file" accept=".json,application/json" hidden></label>
    <p class="error" role="alert">${view.error || ''}</p>
    ${btn('Удалить мои данные', 'go', 'danger', 'wipe')}`,

  bot: () => `${back(state.goals.length ? 'data' : 'welcome')}${title('Перенести из бота')}
    <ol class="how"><li><span>В боте отправьте <b>/mydata</b></span></li><li><span>Нажмите <b>📤 Показать всё, что хранится</b></span></li><li>Скопируйте это сообщение целиком и вставьте сюда</li></ol>
    <form data-form="bot"><label>Сообщение из бота<textarea name="v" rows="8" required></textarea></label>
    <p class="error" role="alert">${view.error || ''}</p><button class="btn primary">Проверить</button></form>`,

  botCheck: () => {
    const { added, same, over } = view.merge;
    return `${back('bot')}${title(added.length ? 'Проверьте цели' : 'Переносить нечего')}
    ${added.map(g => `<section class="summary"><p class="name">${esc(g.name)}${g.status === 'completed' ? ' ✓' : ''}</p><p class="sub">${C.currency(g.balance)} из ${C.currency(g.target)}</p></section>`).join('')}
    ${same.length ? `<p class="note">Уже есть в приложении, не меняем: ${esc(same.join(', '))}.</p>` : ''}
    ${over.length ? `<p class="note">Не поместились, своих целей может быть не больше ${C.OWN_LIMIT}: ${esc(over.join(', '))}.</p>` : ''}
    ${view.cut ? '<p class="note">Бот показал не все записи. Накопленные суммы перенесутся, а история взносов может быть неполной.</p>' : ''}
    ${added.length ? btn('Перенести', 'doBot') : ''}${btn('Отмена', 'go', 'text', state.goals.length ? 'data' : 'welcome')}`;
  },

  restore: () => `${title('Заменить данные?', `В копии целей: ${view.data.goals.length}, взносов: ${view.data.deposits.length}. Текущие данные на этом устройстве будут заменены.`)}
    ${btn('Да, восстановить', 'doRestore')}${btn('Отмена', 'go', 'text', 'data')}`,

  wipe: () => `${title('Удалить все данные?', 'Цели, взносы и настройки. Это нельзя отменить.')}${btn('Да, удалить всё', 'doWipe', 'danger')}${btn('Отмена', 'go', 'primary', 'data')}`,
};

function goalCard(g) {
  return `<section class="summary"><p class="name">${esc(g.name)}</p><p class="big">${C.currency(g.balance)}</p><p class="sub">из ${C.currency(g.target)} · ${C.percent(g)}%</p>${bar(g)}<p class="sub">Осталось ${C.currency(Math.max(0, g.target - g.balance))}</p></section>`;
}

let wave = null;
// Длинные строки не переносим — уменьшаем шрифт.
function fitQuote() {
  const q = app.querySelector('.quote');
  q.style.fontSize = '';
  let f = parseFloat(getComputedStyle(q).fontSize);
  while (f > 20 && [...q.children].some(l => l.scrollWidth > q.clientWidth)) q.style.fontSize = --f + 'px';
}
function render() {
  app.innerHTML = (memory ? `<p class="error">${memory}</p>` : '') + SCREENS[view.name]();
  wave = null;
  if (view.name !== 'card') return;
  fitQuote();
  document.fonts.ready.then(() => view.name === 'card' && fitQuote());
  const after = view.after, total = C.totalSaved(state), sum = app.querySelector('#total');
  wave = startWave(app.querySelector('canvas'), {
    from: share(after ? after.before : total), to: share(total), energy: after ? 1 : 0,
    onStep: after && (p => { sum.textContent = C.currency(Math.round((after.before + (total - after.before) * p) / 100) * 100); if (p > .995) sum.textContent = C.currency(total); }),
  });
}

async function download(name, text, type) {
  if (native) {
    const { uri } = await native.Filesystem.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
    return native.Share.share({ title: name, url: uri }).catch(() => {});
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const draftReminder = (freq) => {
  const r = state.reminder;
  return { freq: freq || r?.freq || 'daily', weekday: r?.weekday || 7, daysText: r?.days?.join(' и ') || '5 и 20', time: r?.time || '19:30' };
};
function afterPlan(id, edit) {
  save();
  if (edit) return go('goal', { id });
  if (state.reminder) return go('ready', { id });
  const g = C.goalById(state, id);
  go('reminder', { id, onboarding: true, draft: draftReminder(g.planInterval === 'monthly' ? 'monthly' : 'weekly') });
}
const startDeposit = id => {
  const active = C.activeGoals(state);
  if (id) return go('amount', { id });
  if (active.length === 1) return go('amount', { id: active[0].id });
  go(active.length ? 'pick' : 'goals');
};

const ACTIONS = {
  go: (arg, el) => go(arg, { id: Number(el.dataset.id) || view.id }),
  start: () => { state.started = true; save(); navigator.storage?.persist?.(); go('newGoal'); },
  template: name => go('target', { goalName: name }),
  planOption: i => { const [, a, f] = C.PLAN_OPTIONS[i]; C.setPlan(state, view.id, a, f); afterPlan(view.id, view.edit); },
  planAny: () => { C.setPlan(state, view.id, 0, 'anytime'); afterPlan(view.id, view.edit); },
  editPlan: id => go('plan', { id: Number(id), edit: true }),
  editReminder: () => go('reminder', { draft: draftReminder() }),
  draft: arg => {
    const [k, v] = arg.split(':');
    const f = app.querySelector('form');
    if (f?.days) view.draft.daysText = f.days.value;
    if (f?.time) view.draft.time = f.time.value;
    view.draft[k] = k === 'weekday' ? Number(v) : v;
    view.error = ''; render();
  },
  noReminder: () => { state.reminder = null; save(); view.onboarding ? go('ready', { id: view.id }) : go('settings'); },
  open: id => go('goal', { id: Number(id) }),
  deposit: id => startDeposit(Number(id) || 0),
  confirm: a => go('confirm', { id: view.id, amount: Number(a) }),
  save: () => {
    const before = C.totalSaved(state);
    const { goal, milestone } = C.deposit(state, view.id, view.amount);
    save();
    if (fromCard) return go('card', { thought: fromCard.thought, after: { id: goal.id, amount: view.amount, milestone, before } });
    go('done', { id: goal.id, amount: view.amount, milestone });
  },
  undo: () => {
    const onCard = view.name === 'card';
    let last;
    try { last = C.undoLast(state); } catch (e) { return go('goal', { id: state.deposits.at(-1).goalId, error: e.message }); }
    save(); onCard ? go('card') : last && C.goalById(state, last.goalId) ? go('goal', { id: last.goalId }) : go('goals');
  },
  fromCard: () => {
    fromCard = { thought: view.thought ?? today() };
    const active = C.activeGoals(state);
    if (active.length === 1 && active[0].planAmount) return go('confirm', { id: active[0].id, amount: active[0].planAmount });
    startDeposit(0);
  },
  // Не перерисовываем экран, чтобы волна не начиналась заново.
  nextThought: (_, el) => {
    view.thought = ((view.thought ?? today()) + 1) % C.THOUGHTS.length;
    el.innerHTML = lines(view.thought); fitQuote(); wave?.stir();
  },
  entry: id => go('entry', { id: view.id, entry: Number(id) }),
  askDeleteEntry: () => { view.sure = true; view.error = ''; render(); },
  doDeleteEntry: id => {
    try { C.deleteEntry(state, Number(id)); } catch (e) { view.sure = false; return fail(e.message); }
    save(); go('goal', { id: view.id });
  },
  archive: id => { C.archive(state, Number(id)); save(); go('goals'); },
  unarchive: id => {
    try { C.unarchive(state, Number(id)); } catch (e) { return fail(e.message); }
    save(); go('goal', { id: Number(id) });
  },
  skip: () => { state.skipDay = C.dayOf(); save(); render(); },
  doDeleteGoal: id => { C.deleteGoal(state, Number(id)); save(); go('goals'); },
  ics: () => download('snachala-sebe.ics', C.calendarFile(state.reminder), 'text/calendar'),
  export: () => download(`sebe-kopiya-${C.dayOf()}.json`, JSON.stringify({ data: state }), 'application/json'),
  doBot: () => { state = view.merge.state; save(); navigator.storage?.persist?.(); go('goals'); },
  doRestore: () => { state = view.data; state.started = true; save(); go('goals'); },
  doWipe: () => { state = C.emptyState(); try { localStorage.removeItem(KEY); } catch {} syncNotifications(); go('welcome'); },
};

const fail = msg => { const p = app.querySelector('.error[role=alert]'); if (p) p.textContent = msg; };
const FORMS = {
  bot: v => {
    let bot;
    try { bot = C.parseBot(v); } catch (e) { return fail(e.message); }
    go('botCheck', { merge: C.mergeBot(state, bot), cut: bot.cut });
  },
  goalName: v => v.trim() ? go('target', { goalName: v.trim() }) : fail('Напишите название цели.'),
  target: v => {
    const t = C.asKopecks(v);
    if (!t) return fail('Напишите сумму в рублях, например 50 000.');
    const raw = app.querySelector('[name=start]').value.trim(), start = raw && !/^0+([.,]0*)?$/.test(raw) ? C.asKopecks(raw) : 0;
    if (raw && !start && !/^0+([.,]0*)?$/.test(raw)) return fail('Проверьте, сколько уже есть. Например, 10 000.');
    let g;
    try { g = C.addGoal(state, view.goalName, t, start); } catch (e) { return fail(e.message); }
    save(); go('plan', { id: g.id });
  },
  rename: v => {
    try { C.renameGoal(state, view.id, v); } catch (e) { return fail(e.message); }
    save(); go('goal', { id: view.id });
  },
  editTarget: v => {
    const t = C.asKopecks(v);
    if (!t) return fail('Напишите сумму в рублях, например 50 000.');
    C.setTarget(state, view.id, t); save(); go('goal', { id: view.id });
  },
  amount: v => {
    const a = C.asKopecks(v);
    if (!a) return fail('Введите сумму больше нуля. Например, 300 или 300,50.');
    go('confirm', { id: view.id, amount: a });
  },
  spend: v => {
    const x = C.asKopecks(v);
    if (!x) return fail('Введите сумму больше нуля. Например, 300 или 300,50.');
    try { C.withdraw(state, view.id, x); } catch (e) { return fail(e.message); }
    save(); go('goal', { id: view.id });
  },
  start: v => {
    const zero = /^0+([.,]0*)?$/.test(v.trim()), x = zero ? 0 : C.asKopecks(v);
    if (!x && !zero) return fail('Напишите сумму в рублях, например 10 000.');
    try { C.setStart(state, view.id, x); } catch (e) { return fail(e.message); }
    save(); go('goal', { id: view.id });
  },
  entry: (v, f) => {
    const x = C.asKopecks(v);
    if (!x) return fail('Введите сумму больше нуля. Например, 300 или 300,50.');
    try { C.editEntry(state, view.entry, x, f.day.value); } catch (e) { return fail(e.message); }
    save(); go('goal', { id: view.id });
  },
  plan: (v, f) => {
    const a = C.asKopecks(v);
    if (!a) return fail('Напишите сумму в рублях, например 2 000.');
    C.setPlan(state, view.id, a, f.freq.value); afterPlan(view.id, view.edit);
  },
  reminder: (_, f) => {
    const d = view.draft, r = { freq: d.freq, time: f.time.value };
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)) return fail('Выберите время.');
    if (r.freq === 'weekly') r.weekday = d.weekday;
    if (r.freq === 'monthly') { r.days = C.parseMonthDays(f.days.value); if (!r.days) return fail('Напишите число от 1 до 31. Можно несколько, например: 5 и 20'); }
    state.reminder = r; save();
    view.onboarding ? go('ready', { id: view.id }) : go(native ? 'settings' : 'reminderSaved');
  },
};

app.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) ACTIONS[el.dataset.act](el.dataset.arg, el); });
app.addEventListener('input', e => {
  const el = e.target;
  if (el.inputMode !== 'decimal') return;
  // Курсор остаётся после той же цифры, после которой стоял.
  let n = el.value.slice(0, el.selectionStart).replace(/[^\d.,]/g, '').length, i = 0;
  el.value = C.groupDigits(el.value);
  while (n > 0 && i < el.value.length) if (el.value[i++] !== ' ') n--;
  el.setSelectionRange(i, i);
});
app.addEventListener('submit', e => { e.preventDefault(); const f = e.target; FORMS[f.dataset.form](f.v?.value ?? '', f); });
app.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  try { go('restore', { data: C.parseBackup(await e.target.files[0].text()) }); }
  catch { view.error = 'Не получилось прочитать копию. Текущие данные не изменились.'; render(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && view.name === 'goals') render(); });
render();
syncNotifications();
native?.App.addListener('backButton', () => ['goals', 'welcome'].includes(view.name) ? native.App.exitApp() : go(state.goals.length ? 'goals' : 'newGoal'));
if ('serviceWorker' in navigator && !native && !window.NO_SW) navigator.serviceWorker.register('sw.js').catch(() => {});
