import { en } from './en'
import { bn } from './bn'
import type { TranslationSchema } from './types'

export type Language = 'en' | 'bn'

export const translations: Record<Language, TranslationSchema> = {
  en,
  bn,
}

export * from './types'

