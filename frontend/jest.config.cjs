/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "jsdom",

  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          jsx: "react-jsx",
          module: "CommonJS",
          types: ["jest", "@testing-library/jest-dom", "node"],
        },
      },
    ],
  },

  testMatch: ["**/?(*.)+(spec|test).[tj]s?(x)"],

  testPathIgnorePatterns: ["/node_modules/", "/e2e/", "/e2e-integration/"],

  setupFilesAfterEnv: ["<rootDir>/src/setupTests.ts"],
};