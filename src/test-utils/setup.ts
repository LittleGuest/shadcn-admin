import i18n from '@/locales/i18n'
import '@/styles/index.css'

// Existing assertions are written against the English copy, so keep tests in English.
i18n.changeLanguage('en')

// Render without animations/transitions so tests observe the final UI state
// immediately and never click through mid-animation overlays.
const resetStyles = document.createElement('style')
resetStyles.textContent = `
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
`
document.head.appendChild(resetStyles)
