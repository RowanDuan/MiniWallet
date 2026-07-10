// export interface Web3State {
//   account?: string
//   chainId?: number
//   selectedWallet?: string
// }

export type InjectedProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
  on?: any
  removeListener?: any
  chainId?: string
}

export type ChainConfig = {
  id: number
  name: string
  // rpcUrl: string
  symbol: string
  decimals: number
}

export interface WalletProvider {
  id: string
  name: string
  icon: string
}

export type WalletSate = {
  account: string
  balance: string
  isConnected: boolean
  connectingWallet: WalletProvider | null
  selectedChain: ChainConfig | null
  wallet: WalletProvider | undefined
  chains: ChainConfig[]
  connect: (provider: WalletProvider) => Promise<void>
  disconnect: () => Promise<void>
  switchChain: (chain: ChainConfig) => Promise<void>
}

export type MiniWalletButtonProps = {
  label?: string | null
}
