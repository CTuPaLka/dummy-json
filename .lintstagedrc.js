const prettierWrite = "prettier --write";

export default {
  // Конфигурационные и корневые файлы — только prettier
  ".lintstagedrc.js": [prettierWrite],
  "commitlint.config.js": [prettierWrite],
  "next.config.js": [prettierWrite],
  "setup-code-quality.js": [prettierWrite],
  "*.config.{js,cjs,ts}": [prettierWrite],
  "*.js": [prettierWrite],
  "*.jsx": [prettierWrite],
  "*.ts": [prettierWrite],
  "*.tsx": [prettierWrite],

  // Все кодовые файлы в src и tests — prettier + eslint
  "src/**/*.{js,jsx,ts,tsx}": [
    prettierWrite,
    "eslint --fix --max-warnings 0 --ignore-path .eslintignore",
  ],
  "tests/**/*.{js,jsx,ts,tsx}": [
    prettierWrite,
    "eslint --fix --max-warnings 0 --ignore-path .eslintignore",
  ],

  // Остальные форматы
  "*.{json,md,yml,yaml}": [prettierWrite],
  "*.{css,scss,sass,less}": [prettierWrite],
  "*.{html,htm}": [prettierWrite],
};
