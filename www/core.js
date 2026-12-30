// Правила бота «Сначала себе» v5.1.1, перенесённые без сервера. Деньги — целые копейки.
export const TEMPLATES = ['Подушка безопасности', 'Отпуск', 'Крупная покупка', 'Первоначальный взнос', 'Обучение', 'Подарок'];
export const OWN_LIMIT = 5;
const PICTURES = { 'Подушка безопасности': 'umbrella', 'Отпуск': 'plane', 'Крупная покупка': 'bag', 'Первоначальный взнос': 'house', 'Обучение': 'cap', 'Подарок': 'gift' };
// Значок своей цели подбирается по словам в названии; не узнали — звезда. Порядок важен.
const WORDS = [
  [/стиральн|посудомо|швейн|кофемашин|холодильн|телевизор/, 'bag'],
  [/свадьб|кольц|помолвк/, 'rings'], [/ремонт|кухн|ванн|обои/, 'roller'],
  [/машин|автомоб|(^| )авто( |$)|тачк/, 'car'], [/ноутбук|компьютер|макбук/, 'laptop'],
  [/телефон|айфон|iphone|смартфон/, 'phone'], [/квартир|ипотек|дач|жиль|(^| )дом(а|ик)?( |$)/, 'house'],
  [/отпуск|отдых|путешеств|поездк|(^| )мор(е|ю)( |$)|билет/, 'plane'],
  [/учеб|обучен|курс|универ|школ|образован/, 'cap'], [/подар/, 'gift'],
  [/подушк|запас|резерв|черный день/, 'umbrella'], [/покупк|шуб|сумк|одежд|мебел|диван|техник/, 'bag'],
];
// Свои — всё, что названо не по шаблону.
export const ownGoals = s => shownGoals(s).filter(g => !TEMPLATES.includes(g.name));
export const shownGoals = s => s.goals.filter(g => !g.archived);
export const archivedGoals = s => s.goals.filter(g => g.archived);
export const totalSaved = s => shownGoals(s).reduce((a, g) => a + g.balance, 0);
export const picture = g => PICTURES[g.name] || WORDS.find(([re]) => re.test(g.name.toLowerCase().replaceAll('ё', 'е')))?.[1] || 'star';
export const PLAN_OPTIONS = [['500 ₽ в неделю', 50000, 'weekly'], ['1 000 ₽ в неделю', 100000, 'weekly'], ['3 000 ₽ в месяц', 300000, 'monthly'], ['5 000 ₽ в месяц', 500000, 'monthly']];
export const WEEKDAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
export const MONTH_DAYS = [1, 5, 10, 15, 20, 25];
export const TIMES = ['09:00', '13:00', '19:30'];
export const QUIPS = ['Себе сегодня заплатили? Остальные и так умеют выставлять счета.', 'Корзина на маркетплейсе полна надежд.'];
// Мысли дня, строки разбиты так, как задумано автором.
export const THOUGHTS = [
  ['Пусть ваши понты', 'лежат на вкладе.', 'Там на них хотя бы', 'капают проценты.'],
  ['Нашла в семейном', 'бюджете статью', '«Мама обойдется».', 'Почерк мой.'],
  ['До бесплатной доставки', 'не хватало 900 рублей.', 'Доставка стоила 250.'],
  ['Из дорогого мне', 'особенно идет', 'свободный понедельник.'],
  ['Банк одобрил', 'мне кредит.', 'Я пока нет.'],
  ['Вы на что копите?', 'На черный день', 'или на белые ночи', 'в Петербурге?'],
  ['Два года плачу', 'за один сериал.', 'Начинаю подозревать,', 'что я его продюсер.'],
  ['В день зарплаты', 'сначала плачу себе.', 'Я, между прочим,', 'весь месяц работала.'],
  ['На родительском', 'собрании я опять', 'узнала, на что коплю.'],
  ['Убрала из брони', '«вид на море».', 'Добавила два дня', 'на море.'],
  ['Если я сэкономила', '800 рублей, то где они?', 'Я как финансист', 'интересуюсь.'],
  ['Вы считали,', 'во сколько вам', 'обходится фраза', '«Мне неудобно', 'отказать»?'],
  ['Пока копила на сумку,', 'сумка разонравилась.', 'Деньги по-прежнему', 'нравятся.'],
  ['Курьер берет', 'за срочность.', 'Интересно, почему', 'я до сих пор стесняюсь?'],
  ['Стиральная машина', 'сломалась. В отпуск', 'мы все равно едем.', 'За это и люблю заначки.'],
  ['Я заказывала салат.', 'Судя по моей доле', 'в счете, вино мне', 'тоже понравилось.'],
  ['Мечтаю жить', 'на проценты.', 'Пока получается', 'завтракать.'],
  ['Три часа с подругой', 'за 350 рублей.', 'И вы предлагаете мне', 'экономить на кофе?'],
  ['Если бы никто не знал,', 'сколько стоит ваша', 'машина, вы бы купили', 'ту же самую?'],
  ['Купила себе субботу.', 'В чеке она называется', '«Генеральная уборка».'],
  ['Мне добавили 20%', 'к зарплате и 25%', 'к рабочему дню.', 'Час моей работы', 'подешевел.'],
  ['Как дни рождения', 'близких из года в год', 'попадают в категорию', '«Непредвиденные', 'расходы»?'],
  ['Я за раздельные счета.', 'Один на жизнь.', 'Второй на случай', '«Да ну вас всех».'],
  ['Платье на один вечер.', 'Рассрочка на полгода.'],
  ['«Что тебе подарить?»', 'Чуть не сказала', '«Ой, да ничего».', 'Вовремя нашла ссылку.'],
  ['Обсуждать зарплату', 'гораздо приятнее,', 'когда на счете', 'лежат еще три.'],
  ['Я бы тоже откладывала', 'все карманные деньги,', 'будь у меня', 'такая мама, как я.'],
  ['Где я вижу себя', 'через пять лет?', 'На террасе у моря.', 'Могу прислать смету.'],
  ['На счете «Отпуск»', 'снова ноль.', 'Зато какая у вас', 'фотография на заставке!'],
  ['Свобода стоит денег.', 'Я даже знаю,', 'сколько в месяц.'],
];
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
export const currency = k => new Intl.NumberFormat('ru-RU', { minimumFractionDigits: k % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(k / 100) + ' ₽';
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = s => Date.parse(s + 'T00:00:00Z') / DAY;
export const percent = g => Math.min(100, Math.floor(g.balance * 100 / g.target));

export const emptyState = () => ({ version: 1, started: false, nextId: 1, goals: [], deposits: [], withdrawals: [], reminder: null, skipDay: null });
export const activeGoals = s => s.goals.filter(g => g.status === 'active' && !g.archived);
export const goalById = (s, id) => s.goals.find(g => g.id === id);
const need = x => { if (!x) throw new Error('Цель не найдена'); return x; };
const money = a => { if (!Number.isSafeInteger(a) || a <= 0 || a > MAX) throw new Error('Некорректная сумма'); return a; };

export function addGoal(s, name, target, start = 0) {
  const clean = String(name).trim().slice(0, 60);
  if (!clean) throw new Error('Нужно название');
  const full = clean[0].toUpperCase() + clean.slice(1);
  const own = !TEMPLATES.includes(full);
  if (own && ownGoals(s).length >= OWN_LIMIT) throw new Error(`Своих целей может быть не больше ${OWN_LIMIT}`);
  const g = { id: s.nextId++, name: full, target: money(target), balance: 0, status: 'active', planAmount: 0, planInterval: null };
  s.goals.push(g);
  if (start) setStart(s, g.id, start);
  return g;
}
export function renameGoal(s, id, name) {
  const g = need(goalById(s, id));
  const clean = String(name).trim().slice(0, 60);
  if (!clean) throw new Error('Нужно название');
  const full = clean[0].toUpperCase() + clean.slice(1);
  if (!g.archived && TEMPLATES.includes(g.name) && !TEMPLATES.includes(full)) {
    if (ownGoals(s).length >= OWN_LIMIT) throw new Error(`Своих целей может быть не больше ${OWN_LIMIT}`);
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
// Остаток меняем на разницу: у перенесённых из бота целей история может быть неполной.
function shift(g, delta) {
  const next = g.balance + delta;
  if (next < 0) throw new Error('Часть этих денег уже отмечена как потраченная. Сначала исправьте расход.');
  if (next > MAX) throw new Error('Некорректная сумма');
  g.balance = next;
  // Достигнутая цель снова становится активной, только если сумма уменьшилась ниже нужной.
  if (next >= g.target) g.status = 'completed';
  else if (delta < 0) g.status = 'active';
}
export function undoLast(s, now = new Date()) {
  const last = undoable(s, now);
  if (!last) return null;
  const g = goalById(s, last.goalId);
  if (g) shift(g, -last.amount);
  s.deposits.pop();
  return last;
}
// Сколько было отложено ещё до приложения: не взнос, в темп и график не входит.
export function setStart(s, id, amount) {
  const g = need(goalById(s, id));
  if (amount) money(amount);
  shift(g, amount - (g.start || 0));
  g.start = amount;
}
export function withdraw(s, id, amount, now = new Date()) {
  const g = need(goalById(s, id));
  money(amount);
  if (amount > g.balance) throw new Error(`В этой цели только ${currency(g.balance)}`);
  shift(g, -amount);
  s.withdrawals.push({ id: s.nextId++, goalId: id, amount, day: dayOf(now) });
}
const findEntry = (s, id) => {
  for (const [list, sign] of [[s.deposits, 1], [s.withdrawals, -1]]) {
    const i = list.findIndex(x => x.id === id);
    if (i >= 0) return { list, sign, i, entry: list[i] };
  }
  throw new Error('Запись не найдена');
};
export const entryById = (s, id) => findEntry(s, id).entry;
export const isSpending = (s, id) => findEntry(s, id).sign < 0;
export function editEntry(s, id, amount, day, now = new Date()) {
  const { list, sign, entry } = findEntry(s, id);
  money(amount);
  if (!/^20\d\d-\d\d-\d\d$/.test(day) || day > dayOf(now)) throw new Error('Выберите дату не позже сегодняшней');
  shift(goalById(s, entry.goalId), sign * (amount - entry.amount));
  Object.assign(entry, { amount, day });
  list.sort((a, b) => a.day.localeCompare(b.day));
}
export function deleteEntry(s, id) {
  const { list, sign, i, entry } = findEntry(s, id);
  shift(goalById(s, entry.goalId), -sign * entry.amount);
  list.splice(i, 1);
}
export function archive(s, id) { need(goalById(s, id)).archived = true; }
export function unarchive(s, id) {
  const g = need(goalById(s, id));
  if (!TEMPLATES.includes(g.name) && ownGoals(s).length >= OWN_LIMIT) throw new Error(`Своих целей может быть не больше ${OWN_LIMIT}`);
  delete g.archived;
}
export function setTarget(s, id, target) {
  const g = need(goalById(s, id));
  g.target = money(target);
  g.status = g.balance >= target ? 'completed' : 'active';
}
export function deleteGoal(s, id) {
  s.goals = s.goals.filter(g => g.id !== id);
  s.deposits = s.deposits.filter(d => d.goalId !== id);
  s.withdrawals = s.withdrawals.filter(d => d.goalId !== id);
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
    return ['BEGIN:VEVENT', `UID:sebe-${stamp}-${i}@snachala-sebe`, `DTSTAMP:${stamp}T000000Z`, `DTSTART:${dayOf(d).replaceAll('-', '')}T${h}${m}00`, 'DURATION:PT10M', `RRULE:${rule}`, 'SUMMARY:Сначала себе', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Сначала себе', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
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
    && (s.withdrawals === undefined || (Array.isArray(s.withdrawals) && s.withdrawals.every(d => int(d.id) && int(d.amount) && d.amount > 0 && /^\d{4}-\d\d-\d\d$/.test(d.day) && s.goals.some(g => g.id === d.goalId))))
    && s.goals.every(g => g.start === undefined || int(g.start))
    && (s.reminder === null || (/^([01]\d|2[0-3]):[0-5]\d$/.test(s.reminder.time) && (s.reminder.freq === 'daily' || (s.reminder.freq === 'weekly' && s.reminder.weekday >= 1 && s.reminder.weekday <= 7) || (s.reminder.freq === 'monthly' && Array.isArray(s.reminder.days) && parseMonthDays(s.reminder.days.join(' '))))));
  if (!ok) throw new Error('Это не файл копии приложения');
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

// Перенос из бота: разбираем сообщение «📤 Всё, что хранится о вас», скопированное из Telegram.
export function parseBot(text) {
  const lines = String(text).split('\n').map(x => x.trim());
  const kop = x => /^\s*0\s*$/.test(x) ? 0 : asKopecks(x.replace(/\s/g, ''));
  const goals = [], deposits = [];
  let reminder = null;
  for (let i = 0; i < lines.length; i++) {
    let m;
    if ((m = lines[i].match(/^•\s*(.+):\s*([\d\s.,]+)₽\s+из\s+([\d\s.,]+)₽\s*(✓)?$/))) {
      const name = m[1].trim().slice(0, 60), target = kop(m[3]);
      if (!target) continue;
      const g = { name, balance: kop(m[2]), target, status: m[4] ? 'completed' : 'active', planAmount: 0, planInterval: null };
      const plan = (lines[i + 1] || '').match(/^План:\s*(?:(без графика)|([\d\s.,]+)₽ (в неделю|в месяц))/);
      if (plan?.[1]) g.planInterval = 'anytime';
      else if (plan && kop(plan[2])) { g.planAmount = kop(plan[2]); g.planInterval = plan[3] === 'в неделю' ? 'weekly' : 'monthly'; }
      goals.push(g);
    } else if ((m = lines[i].match(/^•\s*(\d\d)\.(\d\d)\.(\d{4})\s*—\s*([\d\s.,]+)₽\s*(?:\((.+)\))?$/))) {
      const amount = kop(m[4]);
      if (amount && m[5]) deposits.push({ day: `${m[3]}-${m[2]}-${m[1]}`, amount, goal: m[5].trim().slice(0, 60) });
    } else if ((m = lines[i].match(/^Напоминания:\s*(.+)$/))) {
      const t = m[1], time = t.match(/в ([01]\d|2[0-3]):([0-5]\d)$/);
      if (!time) continue;
      const at = `${time[1]}:${time[2]}`, month = t.match(/раз в месяц,\s*(.+?) числа/);
      if (t.startsWith('каждый день')) reminder = { freq: 'daily', time: at };
      else if (month) { const days = parseMonthDays(month[1]); if (days) reminder = { freq: 'monthly', days, time: at }; }
      else { const weekday = WEEKDAYS.findIndex(d => t.toLowerCase().includes(d.toLowerCase())) + 1; if (weekday) reminder = { freq: 'weekly', weekday, time: at }; }
    }
  }
  if (!goals.length) throw new Error('Не вижу целей. Скопируйте из бота всё сообщение целиком.');
  return { goals, deposits, reminder, cut: /…$|последние \d+ из \d+/m.test(text) };
}

// Добавляет к тому, что уже есть: цели с такими же названиями не трогаем, своих — не больше пяти.
export function mergeBot(s, bot) {
  const next = structuredClone(s), added = [], same = [], over = [], ids = new Map();
  const low = x => x.toLowerCase();
  for (const b of bot.goals) {
    if (next.goals.some(g => low(g.name) === low(b.name))) { same.push(b.name); continue; }
    let g;
    try { g = addGoal(next, b.name, b.target); } catch { over.push(b.name); continue; }
    Object.assign(g, { balance: b.balance, status: b.status, planAmount: b.planAmount, planInterval: b.planInterval });
    ids.set(low(b.name), g.id); added.push(g);
  }
  // В сообщении новые взносы идут первыми, в приложении — последними.
  for (const d of [...bot.deposits].reverse()) {
    const goalId = ids.get(low(d.goal));
    if (goalId) next.deposits.push({ id: next.nextId++, goalId, amount: d.amount, day: d.day });
  }
  next.deposits.sort((a, b) => a.day.localeCompare(b.day));
  next.reminder ||= bot.reminder;
  next.started = true;
  return { state: next, added, same, over };
}

// Разбиваем сумму по тысячам прямо при вводе, чтобы не ошибиться в нулях: 1000000 → 1 000 000.
export function groupDigits(text) {
  const [, int, sep, dec] = String(text).replace(/[^\d.,]/g, '').match(/^(\d*)([.,]?)(\d*)/);
  return int.slice(0, 9).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + sep + dec.slice(0, 2);
}
