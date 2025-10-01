/**
 * @see https://prettier.io/docs/configuration
 * @type {import("prettier").Config}
 */
const config = {
  printWidth: 90,
  singleAttributePerLine: true,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: false,
  jsxSingleQuote: false,
  bracketSpacing: true,
  bracketSameLine: true,
  trailingComma: 'es5',
  quoteProps: 'consistent',
  importOrder: [
    "^react",
    "^next",
    "^~/store",
    "^~/hooks",
    "\\.module\\.scss$",
    "\\.svg|icon|SVG|Icon",
    "^~/components|tap2visit-ui-kit",
    "^~/modules",
    "^~/utils",
    "^~/helpers",
    "^./(.*)$",
  ],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true,
  plugins: ["@trivago/prettier-plugin-sort-imports"],
};

module.exports = config;
