import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The service worker is a plain script served as-is.
    "public/sw.js",
    // Icon generation is a build-time node script.
    "scripts/**",
  ]),
]);

export default eslintConfig;
