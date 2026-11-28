const config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  coverageDirectory: 'coverage',
  // CI runs `jest --coverage`, which fails below this (see
  // .github/workflows/run-tests.yml).
  coverageThreshold: { global: { statements: 90, lines: 90 } },
};

export default config
