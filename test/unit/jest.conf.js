const path = require('path')

module.exports = {
  verbose: true,
  testURL:"http://localhost/",
  rootDir: path.resolve(__dirname, '../../'),
  moduleFileExtensions: [
    'js',
    'json',
    'vue'
  ],
  moduleNameMapper: {
    "\\.(jpg|jpeg|png|gif)$": "<rootDir>/test/unit/__mocks__/fileMock.js",
    ".*\\.(css|less|scss)$": "<rootDir>/test/unit/__mocks__/styleMock.js",
  },
  transform: {
    '^.+\\.js$': '<rootDir>/node_modules/babel-jest',
    '.*\\.(vue)$': '<rootDir>/node_modules/vue-jest',
  },
  "testEnvironmentOptions": {
    "resources": "usable"
  },
  snapshotSerializers: ['<rootDir>/node_modules/jest-serializer-vue'],
  setupFiles: ['<rootDir>/test/unit/setup'],
  coverageDirectory: '<rootDir>/test/unit/coverage',
  collectCoverageFrom: [
    'src/**/*.{js,vue}',
    '!src/main.js',
    '!src/router/index.js',
    '!**/node_modules/**'
  ]
}
