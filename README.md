# ⏰ lit-date

[![NPM](https://img.shields.io/npm/v/lit-date?style=flat-square)](https://www.npmjs.com/package/lit-date)
![filesize](https://img.shields.io/bundlephobia/minzip/lit-date?label=gzip&color=brightgreen&style=flat-square)
[![codecov](https://img.shields.io/codecov/c/github/3846masa/lit-date?style=flat-square)](https://codecov.io/gh/3846masa/lit-date)

> Light-weight, faster datetime formatter for modern browsers.

`lit-date` is ...

- ⏰ Formatter for **Date** object
- 👼 Light-weight (**~1kB** gzipped!)
- 🦄 Very faster than other datetime libraries (e.g. `moment`)
- 🆕 Powered by `Template literals`

## Install

### Node.js

```bash
npm i --save lit-date
# -- OR --
yarn add lit-date
```

### Browser

```html
<script src="https://unpkg.com/lit-date"></script>
```

```html
<script type="module">
  import litdate from 'https://unpkg.com/lit-date?module';
</script>
```

## Usage

```js
const text = litdate`${'YYYY'}/${'MM'}/${'DD'}`(new Date());
console.log(text);
```

```js
// i18n
const dayOfWeek = ({ dayOfWeek }) => [...'日月火水木金土'][dayOfWeek];
const format = litdate`${'M'}月${'D'}日${dayOfWeek}曜日`;
console.log(format(new Date()));
```

See [examples](https://github.com/3846masa/lit-date/tree/main/examples).

## Benchmark

Benchmarks run in Chromium, WebKit, and Firefox on macOS in CI. The latest SVG reports are published to GitHub Pages.

### Basic usage

![Basic usage](https://3846masa.github.io/lit-date/benchmarks/basic-usage.svg)

### Advanced usage

![Advanced usage](https://3846masa.github.io/lit-date/benchmarks/advanced-usage.svg)

See [benchmarks](https://github.com/3846masa/lit-date/tree/main/benchmarks) for more details.

### Bundle size

![Bundle size](https://3846masa.github.io/lit-date/benchmarks/bundle-size.svg)

## Contribute

PRs accepted.

## License

[MIT (c) 3846masa](https://github.com/3846masa/lit-date/blob/main/LICENSE)
