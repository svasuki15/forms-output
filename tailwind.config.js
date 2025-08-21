/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
  "./index.html",
  "./src/**/*.{js,ts,jsx,tsx}",
  "./pages/**/*.{js,ts,jsx,tsx}",
  "./components/**/*.{js,ts,jsx,tsx}",
  "./components/ui/**/*.{js,ts,jsx,tsx}",
  "./*.{js,ts,jsx,tsx,html}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        garamond: ['EB Garamond', 'Garamond', 'serif'],
      },
      colors: {
        // Brand palette
        brand: {
          dark: '#44087D',    
          light: '#E6E6F8',   
        },
        grey: '#727D85',      
        text: {
          DEFAULT: '#000000', 
          light: '#727D85',   
          dark: '#F5F5F5',    
        },
        'mna-yellow': '#F2BA46',  
        'mna-orange': '#F2AA5C',  
      },
    },
  },
  plugins: [],
}
