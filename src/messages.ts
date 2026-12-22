import type { ALEFLocale } from './locale.js'

export interface ALEFMessages {
  continueWithAlef: string
  signInProgress: string
  profileLabel: string
  fallbackUser: string
  signedInWithAlef: string
  continueAs: (name: string) => string
  signOut: string
  signInFailed: string
}

export const ALEF_MESSAGES: Record<ALEFLocale, ALEFMessages> = {
  en: {
    continueWithAlef: 'Continue with ALEF',
    signInProgress: 'ALEF sign-in is in progress.',
    profileLabel: 'ALEF ID profile',
    fallbackUser: 'ALEF ID user',
    signedInWithAlef: 'Signed in with ALEF ID',
    continueAs: (name) => `Continue as ${name}`,
    signOut: 'Sign out',
    signInFailed: 'ALEF sign-in failed.',
  },
  ps: {
    continueWithAlef: 'له ALEF سره دوام ورکړئ',
    signInProgress: 'د ALEF ننوتل روان دي.',
    profileLabel: 'د ALEF ID پېژنیال',
    fallbackUser: 'د ALEF ID کارن',
    signedInWithAlef: 'د ALEF ID سره ننوتلي یاست',
    continueAs: (name) => `د ${name} په توګه دوام ورکړئ`,
    signOut: 'وتل',
    signInFailed: 'د ALEF ننوتل ناکام شول.',
  },
  da: {
    continueWithAlef: 'ادامه با ALEF',
    signInProgress: 'ورود با ALEF در جریان است.',
    profileLabel: 'پروفایل ALEF ID',
    fallbackUser: 'کاربر ALEF ID',
    signedInWithAlef: 'با ALEF ID وارد شده‌اید',
    continueAs: (name) => `ادامه به‌عنوان ${name}`,
    signOut: 'خروج',
    signInFailed: 'ورود با ALEF ناموفق بود.',
  },
  ru: {
    continueWithAlef: 'Продолжить с ALEF',
    signInProgress: 'Выполняется вход через ALEF.',
    profileLabel: 'Профиль ALEF ID',
    fallbackUser: 'Пользователь ALEF ID',
    signedInWithAlef: 'Вы вошли через ALEF ID',
    continueAs: (name) => `Продолжить как ${name}`,
    signOut: 'Выйти',
    signInFailed: 'Не удалось войти через ALEF.',
  },
  'zh-CN': {
    continueWithAlef: '使用 ALEF 继续',
    signInProgress: '正在通过 ALEF 登录。',
    profileLabel: 'ALEF ID 个人资料',
    fallbackUser: 'ALEF ID 用户',
    signedInWithAlef: '已通过 ALEF ID 登录',
    continueAs: (name) => `以 ${name} 的身份继续`,
    signOut: '退出登录',
    signInFailed: 'ALEF 登录失败。',
  },
}

export function messagesForLocale(locale: ALEFLocale): ALEFMessages {
  return ALEF_MESSAGES[locale]
}
