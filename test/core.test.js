import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../www/core.js';

const now = new Date(2027, 0, 5, 12);
const fresh = () => { const s = C.emptyState(); const g = C.addGoal(s, 'отпуск', 1_000_000); return [s, g]; };

test('взнос, вехи, завершение, отмена только в тот же день', () => {
  const [s, g] = fresh();
  assert.equal(C.deposit(s, g.id, 250_000, now).milestone, 'Четверть пути позади!');
  C.deposit(s, g.id, 750_000, now);
  assert.equal(g.status, 'completed');
  assert.throws(() => C.deposit(s, g.id, 1, now));
  assert.equal(C.undoLast(s, new Date(2027, 0, 6)), null);
  assert.equal(C.undoLast(s, now).amount, 750_000);
  assert.deepEqual([g.status, g.balance], ['active', 250_000]);
});
test('смена суммы цели и удаление', () => {
  const [s, g] = fresh();
  C.deposit(s, g.id, 500_000, now);
  C.setTarget(s, g.id, 400_000); assert.equal(g.status, 'completed');
  C.setTarget(s, g.id, 900_000); assert.equal(g.status, 'active');
  C.deleteGoal(s, g.id); assert.deepEqual([s.goals, s.deposits], [[], []]);
});
test('короткий месяц и пропуск дня', () => {
  const r = { freq: 'monthly', days: [31], time: '09:00' };
  assert.ok(C.reminderDay(r, new Date(2027, 1, 28)));
  const [s] = fresh(); s.reminder = { freq: 'daily', time: '09:00' };
  assert.ok(C.dueToday(s, now));
  s.skipDay = C.dayOf(now); assert.ok(!C.dueToday(s, now));
  assert.match(C.calendarFile(r, now), /BYMONTHDAY=28,29,30,31;BYSETPOS=-1/);
});
test('копия: круговой перенос и отказ от чужого файла', () => {
  const [s, g] = fresh(); C.deposit(s, g.id, 100, now);
  assert.deepEqual(C.parseBackup(JSON.stringify({ data: s })), s);
  assert.throws(() => C.parseBackup('{"data":{"version":1}}'));
});

// Сверка расчётов с кодом бота (BOT=путь к bot-v5.1.1-private.mjs).
test('расчёты совпадают с ботом', { skip: !process.env.BOT }, () => {
  const src = readFileSync(process.env.BOT, 'utf8').replace(/\r/g, '');
  const grab = re => { const m = src.match(re); assert.ok(m, String(re)); return m[0]; };
  const bot = new Function([
    grab(/const MONTHS_RU = .*;/), grab(/const currency = .*;/), grab(/const DAY_MS = .*;/), grab(/const weeksWord = .*;/),
    ...['asKopecks', 'parseMonthDays', 'projection', 'forecastText'].map(n => grab(new RegExp(`^function ${n}\\([\\s\\S]*?^}`, 'm'))),
    'return { asKopecks, currency, parseMonthDays, projection, forecastText, weeksWord };'].join('\n'))();
  for (const t of ['300', '300,50', '1 000', '0', '-1', 'abc', '999999999', '1.234']) assert.equal(C.asKopecks(t), bot.asKopecks(t), t);
  for (const t of ['5 и 20', '31', '0', '1 2 3 4 5', 'x']) assert.deepEqual(C.parseMonthDays(t), bot.parseMonthDays(t), t);
  for (let n = 0; n < 130; n++) assert.equal(C.weeksWord(n), bot.weeksWord(n));
  for (const balance of [0, 120_000, 999_999]) for (const amount of [1_000, 50_000, 300_000]) for (const freq of ['weekly', 'monthly']) {
    const g = { target: 1_000_000, balance, planAmount: amount, planInterval: freq };
    assert.equal(C.projection(g, now), bot.projection(g, amount, freq, now));
    assert.equal(C.forecast(g, amount, now), bot.forecastText(g, amount, now));
    assert.equal(C.currency(amount), bot.currency(amount));
  }
});

test('уведомления: сегодня не напоминаем после взноса, 31-е в феврале — 28-го', () => {
  const [s, g] = fresh(); s.reminder = { freq: 'daily', time: '19:30' };
  assert.equal(C.upcoming(s, now)[0].getDate(), 5);
  C.deposit(s, g.id, 100, now);
  assert.equal(C.upcoming(s, now)[0].getDate(), 6);
  s.reminder = { freq: 'monthly', days: [31], time: '09:00' };
  assert.deepEqual(C.upcoming(s, now, 2).map(C.dayOf), ['2027-01-31', '2027-02-28']);
});

test('не больше пяти своих проектов, у каждого своя картинка', () => {
  const s = C.emptyState();
  for (let i = 1; i <= 5; i++) C.addGoal(s, 'Проект ' + i, 100);
  assert.equal(C.picture(s.goals[0]), 'star');
  for (const [name, p] of [['Машина', 'car'], ['Ремонт кухни', 'roller'], ['Свой дом', 'house'], ['Новый ноутбук', 'laptop'], ['Свадьба', 'rings'], ['Стиральная машина', 'bag'], ['Отпуск на море', 'plane'], ['Домашний кинотеатр', 'star']]) assert.equal(C.picture({ name }), p, name);
  assert.throws(() => C.addGoal(s, 'Шестой', 100), /не больше 5/);
  const g = C.addGoal(s, 'Отпуск', 100);
  assert.throws(() => C.renameGoal(s, g.id, 'Шестой'), /не больше 5/);
  C.renameGoal(s, 1, 'моя студия'); assert.equal(s.goals[0].name, 'Моя студия');
});

test('перенос из бота: настоящее сообщение «Всё, что хранится»', () => {
  const bot = C.parseBot(readFileSync(new URL('./bot-export.txt', import.meta.url), 'utf8'));
  const { state, added } = C.mergeBot(C.emptyState(), bot);
  assert.deepEqual(added.map(g => [g.name, g.balance, g.target, g.planAmount, g.planInterval]),
    [['Ремонт кухни', 1250050, 15000000, 100000, 'weekly'], ['Отпуск', 300000, 6000000, 0, 'anytime']]);
  assert.deepEqual(state.deposits.map(d => d.amount).sort((a, b) => a - b), [300000, 1250050]);
  assert.deepEqual(state.reminder, { freq: 'weekly', weekday: 7, time: '19:30' });
  assert.equal(C.parseBackup(JSON.stringify({ data: state })).goals.length, 2);
  const again = C.mergeBot(state, bot);
  assert.equal(again.added.length, 0); assert.equal(again.state.deposits.length, 2);
  assert.throws(() => C.parseBot('привет'), /Не вижу целей/);
});

test('копейки всегда двумя знаками', () => {
  assert.match(C.currency(1250050), /,50 ₽$/);
  assert.doesNotMatch(C.currency(1250000), /,/);
});

test('суммы при вводе разбиваются по тысячам', () => {
  for (const [a, b] of [['5000', '5 000'], ['1000000', '1 000 000'], ['100 0000', '1 000 000'], ['12500,505', '12 500,50'], ['abc', ''], ['', '']]) assert.equal(C.groupDigits(a), b);
  assert.equal(C.asKopecks(C.groupDigits('999999999')), 99999999900);
});

test('стартовая сумма и расход не входят во взносы', () => {
  const s = C.emptyState(), g = C.addGoal(s, 'Подушка безопасности', 30_000_000, 12_000_000);
  assert.deepEqual([g.balance, C.percent(g), s.deposits.length], [12_000_000, 40, 0]);
  C.deposit(s, g.id, 500_000, now);
  C.withdraw(s, g.id, 3_000_000, now);
  assert.equal(g.balance, 9_500_000);
  assert.equal(C.monthly(s, now).at(-1).sum, 500_000);
  assert.throws(() => C.withdraw(s, g.id, 9_500_001, now), /только/);
  assert.deepEqual(C.parseBackup(JSON.stringify({ data: s })), s);
  C.deleteGoal(s, g.id); assert.deepEqual(s.withdrawals, []);
});

test('исправление и удаление записей, остаток не уходит в минус', () => {
  const [s, g] = fresh();
  C.deposit(s, g.id, 1_000_000, now); assert.equal(g.status, 'completed');
  const id = s.deposits[0].id;
  C.editEntry(s, id, 400_000, '2027-01-01', now);
  assert.deepEqual([g.balance, g.status, s.deposits[0].day], [400_000, 'active', '2027-01-01']);
  assert.throws(() => C.editEntry(s, id, 400_000, '2027-02-01', now), /не позже/);
  C.withdraw(s, g.id, 300_000, now);
  assert.throws(() => C.deleteEntry(s, id), /потраченная/);
  assert.equal(s.deposits.length, 1);
  C.deleteEntry(s, s.withdrawals[0].id); C.deleteEntry(s, id);
  assert.deepEqual([g.balance, s.deposits, s.withdrawals], [0, [], []]);
});

test('архив освобождает место среди своих целей и выходит из общей суммы', () => {
  const s = C.emptyState();
  for (let i = 1; i <= 5; i++) C.addGoal(s, 'Проект ' + i, 1000, 100);
  C.archive(s, 1);
  assert.deepEqual([C.totalSaved(s), C.ownGoals(s).length, C.activeGoals(s).length], [400, 4, 4]);
  C.addGoal(s, 'Новый', 1000);
  assert.throws(() => C.unarchive(s, 1), /не больше 5/);
});

test('копия без расходов из прежней версии читается', () => {
  const [s] = fresh(); delete s.withdrawals;
  assert.deepEqual(C.parseBackup(JSON.stringify({ data: s })).withdrawals, []);
});

test('семнадцать мыслей дня, и все файлы для работы без интернета на месте', () => {
  assert.equal(C.THOUGHTS.length, 17);
  assert.ok(C.THOUGHTS.every(t => t.length && t.every(Boolean)));
  const sw = readFileSync(new URL('../www/sw.js', import.meta.url), 'utf8');
  const files = JSON.parse(sw.match(/const FILES = (\[.*?\]);/)[1]);
  for (const f of files.slice(1)) assert.ok(readFileSync(new URL('../www/' + f, import.meta.url)).length, f);
  assert.ok(files.includes('wave.js'));
});
