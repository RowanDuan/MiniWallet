import type { ChainConfig, WalletProvider } from "./types.ts"
import metamaskIcon from "./icons/metamask.svg"
import coinbaseIcon from "./icons/coinbase.svg"
import okxIcon from "./icons/okx.svg"
import phantomIcon from "./icons/phantom.svg"
import catIcon from "./icons/cat.svg"

export const WALLETS: WalletProvider[] = [
  {
    id: "metamask",
    name: "MetaMask",
    icon: metamaskIcon,
    // installUrl: "https://metamask.io/download/",
  },
  {
    id: "okx",
    name: "OKX",
    icon: okxIcon,
    // installUrl: "https://www.okx.com/web3/wallet",
  },
  {
    id: "phantom",
    name: "Phantom",
    icon: phantomIcon,
    // installUrl: "https://phantom.app/download",
  },
  {
    id: "coinbase",
    name: "Coinbase",
    icon: coinbaseIcon,
    // installUrl: "https://www.coinbase.com/wallet",
  },
  {
    id: "minimask",
    name: "MiniMask",
    icon: catIcon,
    // installUrl: "",
  },
]

/** EIP-6963 rdns → wallet id */
export const RDNS_TO_WALLET_ID: Record<string, string> = {
  "io.metamask": "metamask",
  "com.okex.wallet": "okx", // 沿用旧品牌 OKEx 的问题
  "com.okx.wallet": "okx",
  "app.phantom": "phantom",
  "com.coinbase.wallet": "coinbase",
  "com.minimask.wallet": "minimask",
}

export const DEFAULT_CHAINS: ChainConfig[] = [
  {
    id: 1,
    name: "Ethereum",
    // rpcUrl: "https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID",
    symbol: "ETH",
    decimals: 18,
  },
  {
    id: 11155111,
    name: "Sepolia",
    // rpcUrl: "https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID",
    symbol: "SepoliaETH",
    decimals: 18,
  },
  {
    id: 137, // 0x89
    name: "Polygon",
    // rpcUrl: "https://polygon-mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID",
    symbol: "MATIC",
    decimals: 18,
  },
]
