import { useContext } from "react"
import { MiniWalletContext } from "./MiniWalletContext.tsx"

export function useMiniWallet() {
  const ctx = useContext(MiniWalletContext)

  if (!ctx) {
    throw new Error("useMiniWallet 必须在 MiniWalletProvider 内使用")
  }

  return ctx
}
