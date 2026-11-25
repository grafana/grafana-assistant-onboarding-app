process.env.TZ = 'UTC';

const swcEmotionPlugin = [
  require.resolve('@swc/plugin-emotion'),
  {
    sourceMap: false,
    autoLabel: 'always',
    labelFormat: '[filename]-[local]',
    importMap: {
      '@emotion/css': {
        css: { canonicalImport: ['@emotion/css', 'css'] },
      },
    },
  },
];

module.exports = {
  moduleNameMapper: {
    '\\.(css|scss|sass)$': 'identity-obj-proxy',
  },
  modulePaths: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/jest-setup.js'],
  testEnvironment: '<rootDir>/jest-environment.cjs',
  testEnvironmentOptions: {
    url: 'http://localhost:3000',
  },
  testMatch: ['<rootDir>/src/**/*.{spec,test,jest}.{js,jsx,ts,tsx}'],
  transform: {
    '^.+\\.(t|j)sx?$': [
      '@swc/jest',
      {
        sourceMaps: 'inline',
        jsc: {
          parser: {
            syntax: 'typescript',
            tsx: true,
            dynamicImport: true,
          },
          transform: {
            react: {
              runtime: 'automatic',
            },
          },
          experimental: {
            plugins: [swcEmotionPlugin],
          },
        },
      },
    ],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(?:@grafana|@testing-library|lodash-es|uuid|react-use|screenfull|marked|mermaid)/)',
  ],
  watchPathIgnorePatterns: ['<rootDir>/node_modules', '<rootDir>/dist'],
};
