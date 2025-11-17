/** @type {import('tailwindcss').Config} */
module.exports = {
  
  // --- ¡AÑADE ESTA CLAVE! ---
  featureFlags: {
    cssColorFns: false, // Esto desactiva 'lab()' y 'oklch()'
  },
  // -------------------------

  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ...
    },
  },
  plugins: [],
};