'use client'

import { useContext } from 'react'
import { ALEFContext } from './context.js'
import type { ALEFContextValue } from './types.js'

export function useALEF(): ALEFContextValue {
  const context = useContext(ALEFContext)
  if (context === undefined) {
    throw new Error('useALEF must be used within an ALEFProvider.')
  }
  return context
}
