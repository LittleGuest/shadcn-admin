import { beforeEach } from 'vitest'
import i18n from '@/locales/i18n'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import '@/styles/index.css'

beforeEach(() => {
  useAppPreferenceStore.setState({ accessMode: 'frontend' })
})

i18n.changeLanguage('en')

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
