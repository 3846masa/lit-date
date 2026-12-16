import { configs as sharedConfigs } from '@3846masa/configs/eslint';
import type { Linter } from 'eslint';

const configs: Linter.Config[] = [
  {
    ignores: ['lib', 'coverage', 'benchmarks'],
  },
  ...sharedConfigs,
];

export default configs;
