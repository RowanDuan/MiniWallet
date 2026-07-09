import { createContext } from "react"
import type { WalletSate } from "./types.ts"

export const MiniWalletContext = createContext<WalletSate | null>(null)
