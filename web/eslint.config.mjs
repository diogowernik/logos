import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: [
      "src/components/**/*.{ts,tsx}",
      "src/context/**/*.{ts,tsx}",
      "src/hooks/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/server/*", "@/features/*"],
              message:
                "Use operações de API tipadas; acesso server-only pertence às entradas do app.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/hooks/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/*",
                "@/features/*",
                "@/components/*",
                "@/theme/*",
              ],
              message:
                "Hooks usam contratos, APIs e contextos; não dependem da apresentação.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/types/**/*.ts",
      "src/navigation/location.ts",
      "src/navigation/pwa.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/*",
                "@/features/*",
                "@/components/*",
                "@/context/*",
                "@/hooks/*",
                "@/theme/*",
              ],
              message:
                "Contratos e política de localização são independentes da interface e dos transportes.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/types/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/api/*",
                "@/server/*",
                "@/features/*",
                "@/components/*",
                "@/context/*",
                "@/hooks/*",
                "@/theme/*",
              ],
              message: "Tipos de domínio são contratos neutros.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", ".next-codex/**", "next-env.d.ts"]),
]);
