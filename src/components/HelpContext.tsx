import { createContext, useContext } from 'react'
type Help = { open: () => void; search: () => void; reset: () => void; space: () => void }
export const HelpCtx = createContext<Help>({ open: () => {}, search: () => {}, reset: () => {}, space: () => {} })
export const useHelp = () => useContext(HelpCtx)
