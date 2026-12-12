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
        },
      },
    ],
  },

  testMatch: ["**/?(*.)+(spec|test).[tj]s?(x)"],

  setupFilesAfterEnv: ["<rootDir>/src/setupTests.ts"],
};