# Benchmark for `lit-date`

## Usage

### Benchmark in browser

```bash
pnpm install
pnpm benchmark
```

Benchmarks run with [Vitest Browser Mode](https://vitest.dev/guide/browser) using the
Playwright provider. Results are printed as tables and written as SVG bar charts to
`results/`. `pnpm benchmark` runs Chromium, WebKit and Firefox sequentially; individual
browsers can be run with `pnpm benchmark:chromium`, `pnpm benchmark:webkit` or
`pnpm benchmark:firefox`. Each `results/<describe>.svg` contains one chart per browser
that has results. By default it
launches the locally installed Google Chrome
(`channel: 'chrome'`); install Playwright's Chromium instead if you prefer:
`pnpm exec playwright install chromium` and remove `launchOptions.channel` from
`vitest.config.mts`.

## License

[MIT (c) 3846masa](../LICENSE)
