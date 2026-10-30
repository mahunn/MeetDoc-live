import { useEffect, useState, type ReactNode } from 'react'
import { translations, type Language } from '../translations'
import { LanguageContext } from './useLanguage'

const LANG_STORAGE_KEY = 'meetdoc-lang'

const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en'

  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY)
    if (stored === 'en' || stored === 'bn') {
      return stored
    }
  } catch {
    // LocalStorage might be inaccessible in some sandboxed environments
  }

  return 'en'
}

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language

    try {
      localStorage.setItem(LANG_STORAGE_KEY, language)
    } catch {
      // ignore
    }
  }, [language])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
  }

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'en' ? 'bn' : 'en'))
  }

  const t = translations[language]

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}
