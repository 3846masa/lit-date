import { TZDate } from '@date-fns/tz';
import { DateTimeFormatter, Instant, ZoneId, ZonedDateTime } from '@js-joda/core';
import { Temporal as JsTemporal } from '@js-temporal/polyfill';
import { cdate } from 'cdate';
import { format as dateAndTimeFormat } from 'date-and-time';
import { format as dateFnsFormat } from 'date-fns';
import dateFormat2 from 'date-format';
import dateformat from 'dateformat';
import { timeFormat } from 'd3-time-format';
import dayjs from 'dayjs';
import fecha from 'fecha';
import formatoid from 'formatoid';
import litdate from 'lit-date';
import { DateTime } from 'luxon';
import moment from 'moment';
import momentTz from 'moment-timezone';
import spacetime from 'spacetime';
import strftime from 'strftime';
import { Temporal as PolyTemporal } from 'temporal-polyfill';
import timeStamp from 'time-stamp';
import tinydate from 'tinydate';
import tinytime from 'tinytime';
import { describe, test } from 'vitest';

const date = new Date('2000-01-06T12:34:56.789Z');
const expected = '2000/01/06';

function assert(actual, expected) {
  if (actual !== expected) {
    throw new Error(`${actual} !== ${expected}`);
  }
}

describe('Basic usage', () => {
  test('moment', async ({ bench }) => {
    await bench('moment', () => {
      const actual = moment(date).format('YYYY/MM/DD');
      assert(actual, expected);
    }).run();
  });
  test('luxon', async ({ bench }) => {
    await bench('luxon', () => {
      const actual = DateTime.fromJSDate(date).toFormat('yyyy/MM/dd');
      assert(actual, expected);
    }).run();
  });
  test('fecha', async ({ bench }) => {
    await bench('fecha', () => {
      const actual = fecha.format(date, 'YYYY/MM/DD');
      assert(actual, expected);
    }).run();
  });
  test('date-fns', async ({ bench }) => {
    await bench('date-fns', () => {
      const actual = dateFnsFormat(date, 'yyyy/MM/dd');
      assert(actual, expected);
    }).run();
  });
  test('dayjs', async ({ bench }) => {
    await bench('dayjs', () => {
      const actual = dayjs(date).format('YYYY/MM/DD');
      assert(actual, expected);
    }).run();
  });
  test('dateformat', async ({ bench }) => {
    await bench('dateformat', () => {
      const actual = dateformat(date, 'yyyy/mm/dd');
      assert(actual, expected);
    }).run();
  });
  test('date-format', async ({ bench }) => {
    await bench('date-format', () => {
      const actual = dateFormat2.asString('yyyy/MM/dd', date);
      assert(actual, expected);
    }).run();
  });
  test('time-stamp', async ({ bench }) => {
    await bench('time-stamp', () => {
      const actual = timeStamp('YYYY/MM/DD', date);
      assert(actual, expected);
    }).run();
  });
  test('tinytime', async ({ bench }) => {
    await bench('tinytime', () => {
      const actual = tinytime('{YYYY}/{Mo}/{DD}', { padDays: true, padMonth: true }).render(date);
      assert(actual, expected);
    }).run();
  });
  test('tinydate', async ({ bench }) => {
    await bench('tinydate', () => {
      const actual = tinydate('{YYYY}/{MM}/{DD}')(date);
      assert(actual, expected);
    }).run();
  });
  test('formatoid', async ({ bench }) => {
    await bench('formatoid', () => {
      const actual = formatoid(date, 'YYYY/MM/DD');
      assert(actual, expected);
    }).run();
  });
  test('cdate', async ({ bench }) => {
    await bench('cdate', () => {
      const actual = cdate(date).format('YYYY/MM/DD');
      assert(actual, expected);
    }).run();
  });
  test('lit-date', async ({ bench }) => {
    await bench('lit-date', () => {
      const actual = litdate`${'YYYY'}/${'MM'}/${'DD'}`(date);
      assert(actual, expected);
    }).run();
  });
  test('Intl.DateTimeFormat', async ({ bench }) => {
    const format = new Intl.DateTimeFormat('en-CA', { day: '2-digit', month: '2-digit', year: 'numeric' });
    await bench('Intl.DateTimeFormat', () => {
      assert(format.format(date), '2000-01-06');
    }).run();
  });
  test('Temporal (@js-temporal/polyfill)', async ({ bench }) => {
    await bench('Temporal (@js-temporal/polyfill)', () => {
      const actual = JsTemporal.Instant.fromEpochMilliseconds(date.getTime())
        .toZonedDateTimeISO('Asia/Tokyo')
        .toPlainDate()
        .toString();
      assert(actual, '2000-01-06');
    }).run();
  });
  test('Temporal (temporal-polyfill)', async ({ bench }) => {
    await bench('Temporal (temporal-polyfill)', () => {
      const actual = PolyTemporal.Instant.fromEpochMilliseconds(date.getTime())
        .toZonedDateTimeISO('Asia/Tokyo')
        .toPlainDate()
        .toString();
      assert(actual, '2000-01-06');
    }).run();
  });
  test('date-and-time', async ({ bench }) => {
    await bench('date-and-time', () => {
      assert(dateAndTimeFormat(date, 'YYYY/MM/DD'), expected);
    }).run();
  });
  test('js-joda', async ({ bench }) => {
    const formatter = DateTimeFormatter.ofPattern('yyyy/MM/dd');
    await bench('js-joda', () => {
      const actual = ZonedDateTime.ofInstant(Instant.ofEpochMilli(date.getTime()), ZoneId.systemDefault()).format(
        formatter,
      );
      assert(actual, expected);
    }).run();
  });
  test('spacetime', async ({ bench }) => {
    await bench('spacetime', () => {
      assert(spacetime(date).format('{year}/{iso-month}/{date-pad}'), expected);
    }).run();
  });
  test('d3-time-format', async ({ bench }) => {
    const format = timeFormat('%Y/%m/%d');
    await bench('d3-time-format', () => {
      assert(format(date), expected);
    }).run();
  });
  test('moment-timezone', async ({ bench }) => {
    await bench('moment-timezone', () => {
      assert(momentTz(date).tz('Asia/Tokyo').format('YYYY/MM/DD'), expected);
    }).run();
  });
  test('@date-fns/tz', async ({ bench }) => {
    await bench('@date-fns/tz', () => {
      assert(dateFnsFormat(new TZDate(date, 'Asia/Tokyo'), 'yyyy/MM/dd'), expected);
    }).run();
  });
  test('strftime', async ({ bench }) => {
    await bench('strftime', () => {
      assert(strftime('%Y/%m/%d', date), expected);
    }).run();
  });
});
