import 'dayjs/locale/ja';

import { TZDate } from '@date-fns/tz';
import { Temporal as JsTemporal } from '@js-temporal/polyfill';
import { cdate } from 'cdate';
import { format as dateAndTimeFormat } from 'date-and-time';
import jaLocale from 'date-and-time/locales/ja';
import { format as dateFnsFormat } from 'date-fns';
import { ja as dateFnsLocaleJa } from 'date-fns/locale';
import dateformat, { i18n as dateformatI18n } from 'dateformat';
import { timeFormatLocale } from 'd3-time-format';
import jaJp from 'd3-time-format/locale/ja-JP';
import dayjs from 'dayjs';
import fecha from 'fecha';
import litdate from 'lit-date';
import { DateTime } from 'luxon';
import moment from 'moment';
import momentTz from 'moment-timezone';
import { Temporal as PolyTemporal } from 'temporal-polyfill';
import { describe, test } from 'vitest';

const date = new Date('2000-01-06T12:34:56.789Z');
const expected = '1月6日(木)';

// Prepare
const dayOfWeekToName = ({ dayOfWeek }) => ['日', '月', '火', '水', '木', '金', '土'][dayOfWeek];
Object.assign(dateformatI18n, {
  dayNames: ['日', '月', '火', '水', '木', '金', '土'],
});
fecha.setGlobalDateI18n({
  dayNamesShort: ['日', '月', '火', '水', '木', '金', '土'],
});
const cdateJa = cdate()
  .handler({
    ddd: (dt) => ['日', '月', '火', '水', '木', '金', '土'][dt.getDay()] || '',
  })
  .cdateFn();

function assert(actual, expected) {
  if (actual !== expected) {
    throw new Error(`${actual} !== ${expected}`);
  }
}

describe('Advanced usage', () => {
  test('moment', async ({ bench }) => {
    await bench('moment', () => {
      const actual = moment(date).locale('ja').format('M月D日(ddd)');
      assert(actual, expected);
    }).run();
  });
  test('luxon', async ({ bench }) => {
    await bench('luxon', () => {
      const actual = DateTime.fromJSDate(date).setLocale('ja').toFormat('M月d日(ccc)');
      assert(actual, expected);
    }).run();
  });
  test('fecha', async ({ bench }) => {
    await bench('fecha', () => {
      const actual = fecha.format(date, 'M月D日(ddd)');
      assert(actual, expected);
    }).run();
  });
  test('date-fns', async ({ bench }) => {
    await bench('date-fns', () => {
      const actual = dateFnsFormat(date, 'M月d日(eee)', { locale: dateFnsLocaleJa });
      assert(actual, expected);
    }).run();
  });
  test('dateformat', async ({ bench }) => {
    await bench('dateformat', () => {
      const actual = dateformat(date, 'm月d日(ddd)');
      assert(actual, expected);
    }).run();
  });
  test('cdate', async ({ bench }) => {
    await bench('cdate', () => {
      const actual = cdateJa(date).format('M月D日(ddd)');
      assert(actual, expected);
    }).run();
  });
  test('dayjs', async ({ bench }) => {
    await bench('dayjs', () => {
      const actual = dayjs(date).locale('ja').format('M月D日(ddd)');
      assert(actual, expected);
    }).run();
  });
  test('lit-date', async ({ bench }) => {
    await bench('lit-date', () => {
      const actual = litdate`${'M'}月${'D'}日(${dayOfWeekToName})`(date);
      assert(actual, expected);
    }).run();
  });
  test('Intl.DateTimeFormat', async ({ bench }) => {
    const format = new Intl.DateTimeFormat('ja-JP', { day: 'numeric', month: 'long', weekday: 'short' });
    await bench('Intl.DateTimeFormat', () => {
      assert(format.format(date), expected);
    }).run();
  });
  test('Temporal (@js-temporal/polyfill)', async ({ bench }) => {
    await bench('Temporal (@js-temporal/polyfill)', () => {
      const actual = JsTemporal.Instant.fromEpochMilliseconds(date.getTime())
        .toZonedDateTimeISO('Asia/Tokyo')
        .toPlainDate()
        .toLocaleString('ja-JP', { day: 'numeric', month: 'long', weekday: 'short' });
      assert(actual, '1/6(木)');
    }).run();
  });
  test('Temporal (temporal-polyfill)', async ({ bench }) => {
    await bench('Temporal (temporal-polyfill)', () => {
      const actual = PolyTemporal.Instant.fromEpochMilliseconds(date.getTime())
        .toZonedDateTimeISO('Asia/Tokyo')
        .toPlainDate()
        .toLocaleString('ja-JP', { day: 'numeric', month: 'long', weekday: 'short' });
      assert(actual, expected);
    }).run();
  });
  test('date-and-time', async ({ bench }) => {
    await bench('date-and-time', () => {
      assert(dateAndTimeFormat(date, 'M月D日(ddd)', { locale: jaLocale }), expected);
    }).run();
  });
  test('d3-time-format', async ({ bench }) => {
    const format = timeFormatLocale(jaJp).format('%-m月%-d日(%a)');
    await bench('d3-time-format', () => {
      assert(format(date), expected);
    }).run();
  });
  test('moment-timezone', async ({ bench }) => {
    await bench('moment-timezone', () => {
      assert(momentTz(date).locale('ja').tz('Asia/Tokyo').format('M月D日(ddd)'), expected);
    }).run();
  });
  test('@date-fns/tz', async ({ bench }) => {
    await bench('@date-fns/tz', () => {
      assert(dateFnsFormat(new TZDate(date, 'Asia/Tokyo'), 'M月d日(eee)', { locale: dateFnsLocaleJa }), expected);
    }).run();
  });
});
