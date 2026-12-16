import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

import { build } from 'esbuild';
import htm from 'htm';
import { toXml } from 'xast-util-to-xml';
import { x } from 'xastscript';

const svg = htm.bind(x);

const PRIMARY_PACKAGE = 'lit-date';

const COLORS = {
  background: '#ffffff',
  bar: '#9e9e9e',
  grid: '#e0e0e0',
  muted: '#616161',
  primary: '#1565c0',
  text: '#212121',
};

const FONT_SIZE = {
  axis: 10,
  label: 12,
  source: 11,
  subtitle: 12,
  title: 20,
  value: 11,
};

const LAYOUT = {
  axisHeight: 20,
  axisLabelOffset: 15,
  barHeight: 16,
  gridIntervals: 4,
  headerTop: 96,
  labelOffset: 12,
  labelWidth: 240,
  rightMargin: 160,
  rowHeight: 28,
  sourceY: 76,
  subtitleY: 58,
  titleX: 24,
  titleY: 36,
  valueOffset: 8,
  width: 960,
};

const PLOT_WIDTH = LAYOUT.width - LAYOUT.labelWidth - LAYOUT.rightMargin;

const formatBytes = (bytes) => {
  const units = ['B', 'kB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
};

const measure = async (name) => {
  const result = await build({
    bundle: true,
    format: 'esm',
    logLevel: 'silent',
    minify: true,
    platform: 'browser',
    stdin: {
      contents: `import * as pkg from ${JSON.stringify(name)}; export default pkg;`,
      resolveDir: process.cwd(),
      sourcefile: `${name}.js`,
    },
    write: false,
  });
  const code = result.outputFiles[0].contents;
  return {
    brotli: brotliCompressSync(code).length,
    gzip: gzipSync(code).length,
    min: code.length,
    name,
  };
};

const renderChart = ({ rows, subtitle, title }) => {
  const sorted = [...rows].sort((a, b) => a.value - b.value);
  const max = Math.max(...sorted.map((row) => row.value), 1);
  const plotHeight = sorted.length * LAYOUT.rowHeight;
  const height = LAYOUT.headerTop + plotHeight + LAYOUT.axisHeight;

  const grid = Array.from({ length: LAYOUT.gridIntervals + 1 }, (_, index) => {
    const ratio = index / LAYOUT.gridIntervals;
    const x1 = LAYOUT.labelWidth + PLOT_WIDTH * ratio;
    return svg`
      <g>
        <line stroke=${COLORS.grid} x1=${x1} x2=${x1} y1=${LAYOUT.headerTop} y2=${LAYOUT.headerTop + plotHeight} />
        <text
          fill=${COLORS.muted}
          font-size=${FONT_SIZE.axis}
          text-anchor="middle"
          x=${x1}
          y=${LAYOUT.headerTop + plotHeight + LAYOUT.axisLabelOffset}
        >
          ${formatBytes(max * ratio)}
        </text>
      </g>
    `;
  });

  const bars = sorted.map((row, index) => {
    const y = LAYOUT.headerTop + index * LAYOUT.rowHeight + (LAYOUT.rowHeight - LAYOUT.barHeight) / 2;
    const barWidth = Math.max((row.value / max) * PLOT_WIDTH, 1);
    const isPrimary = row.name === PRIMARY_PACKAGE;
    const labelY = y + LAYOUT.barHeight / 2 + 4;
    const fontWeight = isPrimary ? 'bold' : undefined;

    return svg`
      <g>
        <text
          fill=${isPrimary ? COLORS.primary : COLORS.text}
          font-size=${FONT_SIZE.label}
          font-weight=${fontWeight}
          text-anchor="end"
          x=${LAYOUT.labelWidth - LAYOUT.labelOffset}
          y=${labelY}
        >
          ${row.name}
        </text>
        <rect
          fill=${isPrimary ? COLORS.primary : COLORS.bar}
          height=${LAYOUT.barHeight}
          rx="2"
          width=${barWidth}
          x=${LAYOUT.labelWidth}
          y=${y}
        />
        <text
          fill=${isPrimary ? COLORS.primary : COLORS.muted}
          font-size=${FONT_SIZE.value}
          font-weight=${fontWeight}
          x=${LAYOUT.labelWidth + barWidth + LAYOUT.valueOffset}
          y=${labelY}
        >
          ${formatBytes(row.value)}
        </text>
      </g>
    `;
  });

  return svg`
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-label=${title}
      height=${height}
      role="img"
      viewBox=${`0 0 ${LAYOUT.width} ${height}`}
      width=${LAYOUT.width}
    >
      <rect fill=${COLORS.background} height=${height} width=${LAYOUT.width} />
      <text fill=${COLORS.text} font-size=${FONT_SIZE.title} font-weight="bold" x=${LAYOUT.titleX} y=${LAYOUT.titleY}>
        ${title}
      </text>
      <text fill=${COLORS.muted} font-size=${FONT_SIZE.subtitle} x=${LAYOUT.titleX} y=${LAYOUT.subtitleY}>
        ${subtitle}
      </text>
      <text fill=${COLORS.muted} font-size=${FONT_SIZE.source} x=${LAYOUT.titleX} y=${LAYOUT.sourceY}>
        Source: local esbuild bundle · ${new Date().toISOString().slice(0, 10)}
      </text>
      ${grid} ${bars}
    </svg>
  `;
};

const manifest = JSON.parse(await fs.readFile('package.json', 'utf8'));
const packages = Object.keys(manifest.dependencies);

const results = [];
for (const name of packages) {
  const result = await measure(name);
  results.push(result);
  console.log(
    `${name}: ${formatBytes(result.min)} -> ${formatBytes(result.gzip)} (gzip) / ${formatBytes(result.brotli)} (brotli)`,
  );
}

const resultsDir = path.resolve('results');
await fs.mkdir(resultsDir, { recursive: true });
await fs.writeFile(path.join(resultsDir, 'size.json'), `${JSON.stringify(results, null, 2)}\n`);

const filename = path.join(resultsDir, 'bundle-size.svg');
await fs.writeFile(
  filename,
  `${toXml(
    renderChart({
      rows: results.map(({ brotli, name }) => ({ name, value: brotli })),
      subtitle: 'Minified + brotli bundle size, measured with esbuild (lower is better)',
      title: 'Bundle size (Brotli)',
    }),
  )}\n`,
);
console.log(`SVG size report written to ${filename}`);
