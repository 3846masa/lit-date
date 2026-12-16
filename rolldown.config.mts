import { defineConfig } from 'rolldown';
import type { OutputOptions } from 'rolldown';

const licenseComment = `
/*!
 * Copyright (c) 2018 3846masa
 * Released under the MIT license
 * https://3846masa.mit-license.org
 */
`.trim();

const defaultOutput: OutputOptions = {
  banner: licenseComment,
  minify: {
    compress: true,
    mangle: true,
    mangleProps: {
      include: /^_/,
    },
  },
  name: 'litdate',
  sourcemap: true,
};

export default defineConfig([
  {
    input: './src/index.ts',
    output: {
      ...defaultOutput,
      file: './lib/index.mjs',
      format: 'esm',
    },
  },
  {
    input: './src/index.ts',
    output: {
      ...defaultOutput,
      file: './lib/index.js',
      format: 'cjs',
    },
  },
  {
    input: './src/index.ts',
    output: {
      ...defaultOutput,
      file: './lib/index.umd.js',
      format: 'umd',
    },
  },
]);
