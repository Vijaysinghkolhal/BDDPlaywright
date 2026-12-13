// Cucumber CLI configuration enables direct `npx cucumber-js` execution as well as runner.ts.
module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: ['step-definitions/**/*.ts', 'hooks/**/*.ts'],
    paths: ['features/**/*.feature'],
    format: [
      'progress',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
    ],
  },
};