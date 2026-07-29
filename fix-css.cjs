const fs = require('fs');
let code = fs.readFileSync('src/index.css', 'utf8');

// Insert @theme block right after @import "tailwindcss";
const themeBlock = `
@theme {
  --font-sans: "Poppins", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
  --font-mono: "Poppins", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
  --font-serif: "Poppins", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
}
`;

code = code.replace('@import "tailwindcss";', '@import "tailwindcss";\n' + themeBlock);

// Also replace the body font-family
const bodyFontTarget = `    font-family:
      Inter,
      ui-sans-serif,
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;`;

const bodyFontReplacement = `    font-family:
      "Poppins",
      ui-sans-serif,
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;`;

if (code.includes(bodyFontTarget)) {
  code = code.replace(bodyFontTarget, bodyFontReplacement);
} else {
    // maybe it is already changed or single-line?
    code = code.replace(/font-family:[^;]+;/g, 'font-family: var(--font-sans);');
}

fs.writeFileSync('src/index.css', code);
