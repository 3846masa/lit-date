import * as fs from 'node:fs/promises';
import * as path from 'node:path';

import htm from 'htm';
import { toXml } from 'xast-util-to-xml';
import { x } from 'xastscript';

const svg = htm.bind(x);

const BROWSERS = {
  chromium: { color: '#1e88e5', name: 'Chromium' },
  webkit: { color: '#8e24aa', name: 'WebKit' },
  firefox: { color: '#f57c00', name: 'Firefox' },
};

const PRIMARY_LIBRARY = 'lit-date';

const COLORS = {
  background: '#ffffff',
  bar: '#9e9e9e',
  grid: '#e0e0e0',
  muted: '#616161',
  text: '#212121',
};

const FONT_SIZE = {
  axis: 10,
  browser: 14,
  label: 12,
  source: 11,
  subtitle: 12,
  title: 20,
  value: 11,
};

const LAYOUT = {
  axisHeight: 20,
  axisLabelOffset: 15,
  barHeight: 14,
  barRadius: 2,
  bottomPadding: 10,
  browserHeaderHeight: 32,
  browserTitleOffset: 20,
  gridIntervals: 4,
  headerTop: 96,
  labelOffset: 12,
  labelWidth: 220,
  minBarWidth: 1,
  panelGap: 26,
  rightMargin: 150,
  rowHeight: 26,
  rowLabelOffset: 4,
  sourceY: 76,
  subtitleY: 58,
  titleX: 24,
  titleY: 36,
  valueOffset: 8,
  width: 960,
};

const PLOT_WIDTH = LAYOUT.width - LAYOUT.labelWidth - LAYOUT.rightMargin;

const resultsDir = path.resolve('results');

const formatOps = (value) => {
  const rounded = Math.round(value);
  if (rounded >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (rounded >= 1e3) return `${(value / 1e3).toFixed(1)}k`;
  return rounded.toString();
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const orderedBrowsers = (browsers) => Object.keys(BROWSERS).filter((browser) => browsers.includes(browser));

/**
 * Vitest's JSON report is deeply nested. Flatten it once here so that
 * everything downstream works with a plain array of measurements.
 */
const readMeasurements = async () => {
  const measurements = [];

  for (const name of await fs.readdir(resultsDir)) {
    if (!name.endsWith('.json')) continue;
    const browser = BROWSERS[name.slice(0, -'.json'.length)];
    const report = JSON.parse(await fs.readFile(path.join(resultsDir, name), 'utf8'));

    for (const testFile of report.testResults) {
      for (const test of testFile.assertionResults) {
        for (const benchmark of test.benchmarks) {
          const suite = benchmark.name.split(' > ').slice(0, -1).join(' > ');
          for (const task of benchmark.tasks) {
            measurements.push({
              browser: name.slice(0, -'.json'.length),
              file: path.relative(process.cwd(), testFile.name),
              hz: task.throughput.mean,
              library: task.name,
              rme: task.latency.rme,
              suite,
            });
          }
        }
      }
    }
  }

  return measurements;
};

function browserPanel({ browser, measurements, top }) {
  const { color, name } = BROWSERS[browser];
  const sorted = [...measurements].sort((a, b) => b.hz - a.hz);
  const max = Math.max(...sorted.map((measurement) => measurement.hz), 1);
  const plotHeight = sorted.length * LAYOUT.rowHeight;
  const plotTop = top + LAYOUT.browserHeaderHeight;

  const grid = Array.from({ length: LAYOUT.gridIntervals + 1 }, (_, index) => {
    const ratio = index / LAYOUT.gridIntervals;
    const x1 = LAYOUT.labelWidth + PLOT_WIDTH * ratio;
    return svg`
      <g>
        <line stroke=${COLORS.grid} x1=${x1} x2=${x1} y1=${plotTop} y2=${plotTop + plotHeight} />
        <text
          fill=${COLORS.muted}
          font-size=${FONT_SIZE.axis}
          text-anchor="middle"
          x=${x1}
          y=${plotTop + plotHeight + LAYOUT.axisLabelOffset}
        >
          ${formatOps(max * ratio)}
        </text>
      </g>
    `;
  });

  const rows = sorted.map((measurement, index) => {
    const y = plotTop + index * LAYOUT.rowHeight + (LAYOUT.rowHeight - LAYOUT.barHeight) / 2;
    const barWidth = Math.max((measurement.hz / max) * PLOT_WIDTH, LAYOUT.minBarWidth);
    const isPrimary = measurement.library === PRIMARY_LIBRARY;
    const labelY = y + LAYOUT.barHeight / 2 + LAYOUT.rowLabelOffset;
    const value = `${formatOps(measurement.hz)} ops/s${measurement.rme ? ` ±${measurement.rme.toFixed(1)}%` : ''}`;
    const fontWeight = isPrimary ? 'bold' : undefined;

    return svg`
      <g>
        <text
          fill=${isPrimary ? color : COLORS.text}
          font-size=${FONT_SIZE.label}
          font-weight=${fontWeight}
          text-anchor="end"
          x=${LAYOUT.labelWidth - LAYOUT.labelOffset}
          y=${labelY}
        >
          ${measurement.library}
        </text>
        <rect
          fill=${isPrimary ? color : COLORS.bar}
          height=${LAYOUT.barHeight}
          rx=${LAYOUT.barRadius}
          width=${barWidth}
          x=${LAYOUT.labelWidth}
          y=${y}
        />
        <text
          fill=${isPrimary ? color : COLORS.muted}
          font-size=${FONT_SIZE.value}
          font-weight=${fontWeight}
          x=${LAYOUT.labelWidth + barWidth + LAYOUT.valueOffset}
          y=${labelY}
        >
          ${value}
        </text>
      </g>
    `;
  });

  return svg`
    <g>
      <text
        fill=${color}
        font-size=${FONT_SIZE.browser}
        font-weight="bold"
        x=${LAYOUT.titleX}
        y=${top + LAYOUT.browserTitleOffset}
      >
        ${name}
      </text>
      ${grid} ${rows}
    </g>
  `;
}

function benchmarkSvg({ browsers, file, measurements, suite }) {
  let top = LAYOUT.headerTop;
  const panels = [];
  for (const browser of browsers) {
    const browserMeasurements = measurements.filter((measurement) => measurement.browser === browser);
    panels.push({ browser, measurements: browserMeasurements, top });
    top +=
      LAYOUT.browserHeaderHeight + browserMeasurements.length * LAYOUT.rowHeight + LAYOUT.axisHeight + LAYOUT.panelGap;
  }
  const height = top - LAYOUT.panelGap + LAYOUT.bottomPadding;

  return svg`
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-label=${`${suite} benchmark`}
      height=${height}
      role="img"
      viewBox=${`0 0 ${LAYOUT.width} ${height}`}
      width=${LAYOUT.width}
    >
      <rect fill=${COLORS.background} height=${height} width=${LAYOUT.width} />
      <text
        fill=${COLORS.text}
        font-size=${FONT_SIZE.title}
        font-weight="bold"
        x=${LAYOUT.titleX}
        y=${LAYOUT.titleY}
      >
        ${suite}
      </text>
      <text
        fill=${COLORS.muted}
        font-size=${FONT_SIZE.subtitle}
        x=${LAYOUT.titleX}
        y=${LAYOUT.subtitleY}
      >
        ${file} · operations per second (higher is better)
      </text>
      <text
        fill=${COLORS.muted}
        font-size=${FONT_SIZE.source}
        x=${LAYOUT.titleX}
        y=${LAYOUT.sourceY}
      >
        Source: Vitest Browser Mode · ${new Date().toISOString().slice(0, 10)}
      </text>
      ${panels.map((panel) => browserPanel(panel))}
    </svg>
  `;
}

const measurements = await readMeasurements();
const charts = Map.groupBy(measurements, (measurement) => measurement.suite);

for (const chart of charts.values()) {
  const { file, suite } = chart[0];
  const browsers = orderedBrowsers([...new Set(chart.map((measurement) => measurement.browser))]);
  const filename = path.join(resultsDir, `${slugify(suite)}.svg`);
  await fs.writeFile(filename, `${toXml(benchmarkSvg({ browsers, file, measurements: chart, suite }))}\n`);
  console.log(`SVG benchmark report written to ${filename}`);
}
