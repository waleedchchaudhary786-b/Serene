import { createContext, useContext } from 'react'
export const HelpCtx = createContext<{ open: () => void }>({ open: () => {} })
export const useHelp = () => useContext(HelpCtx)
