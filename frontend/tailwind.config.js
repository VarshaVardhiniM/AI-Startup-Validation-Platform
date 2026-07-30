/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#6366f1', // Indigo 500
          DEFAULT: '#4F46E5', // Indigo 600
          dark: '#4338ca', // Indigo 700
        },
        secondary: {
          light: '#a855f7', // Purple 500
          DEFAULT: '#7C3AED', // Purple 600
          dark: '#6d28d9', // Purple 700
        },
        accent: {
          DEFAULT: '#06B6D4', // Cyan
        },
        background: {
          light: '#F9FAFB', // Light Gray
          DEFAULT: '#FFFFFF', // White
        },
        success: '#10B981', // Green
        warning: '#F59E0B', // Orange
        error: '#EF4444', // Red
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        'soft': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
