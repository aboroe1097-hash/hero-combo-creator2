import base from './playwright.config.js';

export default {
  ...base,
  testDir: './tests/shots',
  workers: 3,
  fullyParallel: true,
  timeout: 90000,
  use: { ...base.use, trace: 'off', deviceScaleFactor: 2 },
};
