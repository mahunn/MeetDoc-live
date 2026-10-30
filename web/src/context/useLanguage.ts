import { createContext, useContext } from 'react'
import type { Language, TranslationSchema } from '../translations'

export interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: TranslationSchema
}

export const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

export type { Language } from '../translations'
