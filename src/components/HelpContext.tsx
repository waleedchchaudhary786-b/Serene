import { createContext, useContext } from 'react'
export const HelpCtx = createContext<{ open: () => void; search: () => void }>({ open: () => {}, search: () => {} })
export const useHelp = () => useContext(HelpCtx)
