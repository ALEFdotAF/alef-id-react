'use client'

import { createContext } from 'react'
import type { ALEFContextValue } from './types.js'

export const ALEFContext = createContext<ALEFContextValue | undefined>(undefined)
