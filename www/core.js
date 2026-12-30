// Правила бота «Сначала себе» v5.1.1, перенесённые без сервера. Деньги — целые копейки.
export const TEMPLATES = ['Подушка безопасности', 'Отпуск', 'Крупная покупка', 'Первоначальный взнос', 'Обучение', 'Подарок'];
export const OWN_LIMIT = 5;
const PICTURES = { 'Подушка безопасности': 'jar', 'Отпуск': 'path', 'Крупная покупка': 'basket', 'Первоначальный взнос': 'envelope', 'Обучение': 'notebook', 'Подарок': 'gift' };
const OWN_PICTURES = ['plan', 'coffee', 'envelope', 'notebook', 'jar'];
// Свой проект — всё, что названо не по шаблону.
export const ownGoals = s => s.goals.filter(g => !TEMPLATES.includes(g.name));
// Только известные имена картинок: данные могли прийти из файла копии.
export const picture = g => PICTURES[g.name] || (OWN_PICTURES.includes(g.art) ? g.art : 'plan');
export const PLAN_OPTIONS = [['500 ₽ в неделю', 50000, 'weekly'], ['1 000 ₽ в неделю', 100000, 'weekly'], ['3 000 ₽ в месяц', 300000, 'monthly'], ['5 000 ₽ в месяц', 500000, 'monthly']];
export const WEEKDAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
export const MONTH_DAYS = [1, 5, 10, 15, 20, 25];
export const TIMES = ['09:00', '13:00', '19:30'];
export const QUIPS = ['Маркетплейсы уже строят планы на ваши деньги. А вы?', 'Кофейня подождёт. Как там ваш капитал свободы?', 'Себе сегодня заплатили? Остальные и так умеют выставлять счета.', 'Небольшой взнос — тоже взнос. Особенно когда он настоящий.', 'Корзина на маркетплейсе полна надежд. А что с вашей целью?', 'Деньги любят счёт. А ваши накопления — ещё и регулярность.'];
export const DISCLAIMER = 'Приложение не даёт инвестиционных рекомендаций и не советует, куда вкладывать деньги. Это помощник для привычки откладывать.';
const MONTHS_TO = ['январю', 'февралю', 'марту', 'апрелю', 'маю', 'июню', 'июлю', 'августу', 'сентябрю', 'октябрю', 'ноябрю', 'декабрю'];
export const MONTH_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const DAY = 86_400_000, MAX = 99_999_999_900;

export function asKopecks(text) {
  const v = String(text).replace(/[ \u00a0\u202f]/g, '');
  if (!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(v)) return 0;
  const [r, c = ''] = v.split(/[.,]/);
  const n = Number(r) * 100 + Number(c.padEnd(2, '0'));
  return n > 0 && n <= MAX ? n : 0;
}
export const currency = k => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(k / 100) + ' ₽';
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = s => Date.parse(s + 'T00:00:00Z') / DAY;
export const percent = g => Math.min(100, Math.floor(g.balance * 100 / g.target));

export const emptyState = () => ({ version: 1, started: false, nextId: 1, goals: [], deposits: [], reminder: null, skipDay: null });
export const activeGoals = s => s.goals.filter(g => g.status === 'active');
export const goalById = (s, id) => s.goals.find(g => g.id === id);
const need = x => { if (!x) throw new Error('Цель не найдена'); return x; };
const money = a => { if (!Number.isSafeInteger(a) || a <= 0 || a > MAX) throw new Error('Некорректная сумма'); return a; };

export function addGoal(s, name, target) {
  const clean = String(name).trim().slice(0, 60);
  if (!clean) throw new Error('Нужно название');
  const full = clean[0].toUpperCase() + clean.slice(1);
  const own = !TEMPLATES.includes(full);
  if (own && ownGoals(s).length >= OWN_LIMIT) throw new Error(`Своих проектов может быть не больше ${OWN_LIMIT}`);
  const art = OWN_PICTURES.find(a => !ownGoals(s).some(g => g.art === a)) || 'plan';
  const g = { id: s.nextId++, name: full, ...(own && { art }), target: money(target), balance: 0, status: 'active', planAmount: 0, planInterval: null };
  s.goals.push(g);
  return g;
}
export function renameGoal(s, id, name) {
  const g = need(goalById(s, id));
  const clean = String(name).trim().slice(0, 60);
  if (!clean) throw new Error('Нужно название');
  const full = clean[0].toUpperCase() + clean.slice(1);
  if (TEMPLATES.includes(g.name) && !TEMPLATES.includes(full)) {
    if (ownGoals(s).length >= OWN_LIMIT) throw new Error(`Своих проектов может быть не больше ${OWN_LIMIT}`);
    g.art = OWN_PICTURES.find(a => !ownGoals(s).some(x => x.art === a)) || 'plan';
  }
  g.name = full;
}
export function setPlan(s, id, amount, interval) {
  const g = need(goalById(s, id));
  g.planInterval = interval;
  g.planAmount = interval === 'anytime' ? 0 : money(amount);
}
export const planText = g => g.planAmount ? currency(g.planAmount) + (g.planInterval === 'weekly' ? ' в неделю' : ' в месяц') : g.planInterval === 'anytime' ? 'без графика' : 'не задан';

export function deposit(s, id, amount, now = new Date()) {
  const g = need(goalById(s, id));
  if (g.status !== 'active') throw new Error('Эта цель уже завершена');
  money(amount);
  const before = g.balance;
  s.deposits.push({ id: s.nextId++, goalId: id, amount, day: dayOf(now) });
  g.balance += amount;
  if (g.balance >= g.target) g.status = 'completed';
  return { goal: g, milestone: milestone(before, g.balance, g.target) };
}
// Отменить можно только самый последний взнос и только в день записи.
export function undoable(s, now = new Date()) {
  const last = s.deposits.at(-1);
  return last && last.day === dayOf(now) ? last : null;
}
export function undoLast(s, now = new Date()) {
  const last = undoable(s, now);
  if (!last) return null;
  s.deposits.pop();
  const g = goalById(s, last.goalId);
  if (g) {
    const status = g.balance - last.amount >= g.target ? g.status : 'active';
    g.balance = Math.max(0, g.balance - last.amount);
    g.status = status;
  }
  return last;
}
export function setTarget(s, id, target) {
  const g = need(goalById(s, id));
  g.target = money(target);
  g.status = g.balance >= target ? 'completed' : 'active';
}
export function deleteGoal(s, id) {
  s.goals = s.goals.filter(g => g.id !== id);
  s.deposits = s.deposits.filter(d => d.goalId !== id);
}
export function milestone(before, after, target) {
  const pct = x => Math.floor(x * 100 / target);
  const m = [75, 50, 25].find(m => pct(before) < m && pct(after) >= m && pct(after) < 100);
  return { 25: 'Четверть пути позади!', 50: 'Половина цели! Вы на экваторе', 75: 'Три четверти — финиш уже близко!' }[m] || '';
}

export function projection(g, now = new Date()) {
  const left = Math.max(0, g.target - g.balance), usual = g.planAmount;
  if (!usual || !left) return '';
  const steps = Math.ceil(left / usual), d = new Date(now);
  if (g.planInterval === 'weekly') d.setUTCDate(d.getUTCDate() + 7 * steps);
  else d.setUTCMonth(d.getUTCMonth() + steps);
  return `Откладывая ${currency(usual)} ${g.planInterval === 'weekly' ? 'в неделю' : 'в месяц'}, вы накопите к ${MONTHS_TO[d.getUTCMonth()]} ${d.getUTCFullYear()}.`;
}
export function monthly(s, now = new Date()) {
  return [5, 4, 3, 2, 1, 0].map(i => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const ym = dayOf(d).slice(0, 7);
    return { label: MONTH_SHORT[d.getMonth()], sum: s.deposits.filter(x => x.day.startsWith(ym)).reduce((a, x) => a + x.amount, 0) };
  });
}
export function weeklyPace(s, goalId, now = new Date()) {
  const mine = s.deposits.filter(d => d.goalId === goalId);
  if (!mine.length) return 0;
  const today = dayNum(dayOf(now));
  const from = Math.max(Math.min(...mine.map(d => dayNum(d.day))), today - 55);
  const sum = mine.filter(d => dayNum(d.day) >= from).reduce((a, d) => a + d.amount, 0);
  return Math.round(sum * 7 / Math.max(7, today - from + 1) / 100) * 100;
}
export function forecast(g, weekly, now = new Date()) {
  const left = g.target - g.balance;
  if (left <= 0 || !weekly) return '';
  const weeks = Math.ceil(left / weekly);
  if (weeks > 520) return 'При таком темпе путь займёт больше 10 лет. Попробуйте чуть увеличить взнос.';
  const d = new Date(now.getTime() + weeks * 7 * DAY);
  return `При таком темпе дойдёте до цели к ${MONTHS_TO[d.getUTCMonth()]} ${d.getUTCFullYear()}.`;
}
export function streakWeeks(s, now = new Date()) {
  const today = dayNum(dayOf(now));
  const weeks = new Set(s.deposits.map(d => today - dayNum(d.day)).filter(x => x >= 0).map(x => Math.floor(x / 7)));
  let k = weeks.has(0) ? 0 : 1, n = 0;
  while (weeks.has(k)) { n++; k++; }
  return n;
}
export const weeksWord = n => (n % 10 === 1 && n % 100 !== 11) ? 'неделя' : ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) ? 'недели' : 'недель';

export function parseMonthDays(text) {
  const nums = (String(text).match(/\d+/g) || []).map(Number);
  if (!nums.length || nums.length > 4 || nums.some(n => n < 1 || n > 31)) return null;
  return [...new Set(nums)].sort((a, b) => a - b);
}
// reminder: { time:'19:30', freq:'daily'|'weekly'|'monthly', weekday:1..7, days:[..] }
export function scheduleText(r) {
  if (r.freq === 'weekly') return `раз в неделю, ${WEEKDAYS[r.weekday - 1].toLowerCase()}, в ${r.time}`;
  if (r.freq === 'monthly') return `раз в месяц, ${r.days.join(' и ')} числа, в ${r.time}`;
  return `каждый день в ${r.time}`;
}
export function reminderDay(r, d) {
  if (r.freq === 'weekly') return (d.getDay() || 7) === r.weekday;
  if (r.freq === 'monthly') {
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return r.days.some(n => Math.min(n, last) === d.getDate());
  }
  return true;
}
// Напоминание «на сегодня»: время прошло, взноса и пропуска сегодня не было.
export function dueToday(s, now = new Date()) {
  const r = s.reminder, today = dayOf(now);
  if (!r || !activeGoals(s).length || s.skipDay === today || s.deposits.some(d => d.day === today)) return false;
  const [h, m] = r.time.split(':').map(Number);
  return reminderDay(r, now) && now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
}
export const quip = (now = new Date()) => QUIPS[Number(dayOf(now).replaceAll('-', '')) % QUIPS.length];

// Повторяющееся событие для календаря телефона: напоминает, даже когда приложение закрыто.
export function calendarFile(r, now = new Date()) {
  const BY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  const [h, m] = r.time.split(':');
  // Числа 29–31 в коротком месяце переносятся на последний день.
  const rules = r.freq === 'weekly' ? [`FREQ=WEEKLY;BYDAY=${BY[r.weekday - 1]}`]
    : r.freq === 'monthly' ? r.days.map(n => n > 28 ? `FREQ=MONTHLY;BYMONTHDAY=${Array.from({ length: n - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1` : `FREQ=MONTHLY;BYMONTHDAY=${n}`)
    : ['FREQ=DAILY'];
  const stamp = dayOf(now).replaceAll('-', '');
  const events = rules.map((rule, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const one = r.freq === 'monthly' ? { ...r, days: [r.days[i]] } : r;
    while (!reminderDay(one, d)) d.setDate(d.getDate() + 1);
    return ['BEGIN:VEVENT', `UID:sebe-${stamp}-${i}@snachala-sebe`, `DTSTAMP:${stamp}T000000Z`, `DTSTART:${dayOf(d).replaceAll('-', '')}T${h}${m}00`, 'DURATION:PT10M', `RRULE:${rule}`, 'SUMMARY:Сначала себе: отложили себе?', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Отложили себе?', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Snachala sebe//RU', ...events, 'END:VCALENDAR', ''].join('\r\n');
}

// Проверка файла копии: при любой ошибке текущие данные остаются как были.
export function parseBackup(text) {
  const s = JSON.parse(text)?.data;
  const int = x => Number.isSafeInteger(x) && x >= 0;
  const ok = s && s.version === 1 && int(s.nextId) && Array.isArray(s.goals) && Array.isArray(s.deposits)
    && s.goals.every(g => int(g.id) && typeof g.name === 'string' && g.name && g.name.length <= 60 && int(g.target) && g.target > 0 && int(g.balance) && int(g.planAmount) && ['active', 'completed'].includes(g.status) && [null, 'weekly', 'monthly', 'anytime'].includes(g.planInterval))
    && s.deposits.every(d => int(d.id) && int(d.amount) && d.amount > 0 && /^\d{4}-\d\d-\d\d$/.test(d.day) && s.goals.some(g => g.id === d.goalId))
    && (s.reminder === null || (/^([01]\d|2[0-3]):[0-5]\d$/.test(s.reminder.time) && (s.reminder.freq === 'daily' || (s.reminder.freq === 'weekly' && s.reminder.weekday >= 1 && s.reminder.weekday <= 7) || (s.reminder.freq === 'monthly' && Array.isArray(s.reminder.days) && parseMonthDays(s.reminder.days.join(' '))))));
  if (!ok) throw new Error('Это не файл копии «Сначала себе»');
  return { ...emptyState(), ...s };
}

// Даты ближайших уведомлений для приложения на телефоне. Сегодня пропускаем, если взнос или пропуск уже есть.
export function upcoming(s, now = new Date(), count = 60) {
  const r = s.reminder, out = [];
  if (!r || !activeGoals(s).length) return out;
  const [h, m] = r.time.split(':').map(Number);
  for (let i = 0; out.length < count && i < 1900; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m);
    const day = dayOf(at);
    if (at > now && reminderDay(r, at) && day !== s.skipDay && !s.deposits.some(d => d.day === day)) out.push(at);
  }
  return out;
}
