/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'salt-navy':       '#00283d',
        'salt-navy-dark':  '#001e2e',
        'salt-tan':        '#e9dec3',
        'salt-yellow':     '#ffcc29',
        'salt-yellow-hover': '#e6b800',
        'salt-error':      '#EF4444',
        'salt-success':    '#22C55E',
        'salt-text':       '#414141',
        'salt-muted':      '#6B7280',
        'salt-bg':         '#F3F4F6',
        'salt-border':     '#E5E7EB',
      },
      fontFamily: {
        display: ['Anton', 'Inter', 'system-ui', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        starPop: {
          '0%':   { transform: 'scale(1)' },
          '40%':  { transform: 'scale(1.4)' },
          '70%':  { transform: 'scale(1.25)' },
          '100%': { transform: 'scale(1.2)' },
        },
        stateEnter: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          from: { transform: 'scale(0)', opacity: '0' },
          to:   { transform: 'scale(1)',  opacity: '1' },
        },
      },
      animation: {
        starPop:    'starPop 220ms ease forwards',
        stateEnter: 'stateEnter 280ms ease forwards',
        popIn:      'popIn 380ms cubic-bezier(0.34,1.56,0.64,1) forwards',
      },
    },
  },
  plugins: [],
}
