import { createContext, useContext } from 'react'
type Help = { open: () => void; search: () => void; reset: () => void; space: () => void; chai: () => void }
export const HelpCtx = createContext<Help>({ open: () => {}, search: () => {}, reset: () => {}, space: () => {}, chai: () => {} })
export const useHelp = () => useContext(HelpCtx)
