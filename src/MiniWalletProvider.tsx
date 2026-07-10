import {
  useMemo,
  useState,
  type ReactNode,
  useCallback,
  useEffect,
} from "react"
import type {
  WalletProvider,
  WalletSate,
  ChainConfig,
  InjectedProvider,
} from "./types.ts"
import { MiniWalletContext } from "./MiniWalletContext.tsx"
import { formatUnits } from "./utils/formatUnits.ts"
import { DEFAULT_CHAINS, RDNS_TO_WALLET_ID, WALLETS } from "./constants.ts"

export function MiniWalletProvider({
  children,
  chains = [],
}: {
  children: ReactNode
  chains?: ChainConfig[]
}) {
  const [account, setAccount] = useState("")
  const [selectedWalletId, setSelectedWalletId] = useState<string>("")
  const [selectedChainId, setSelectedChainId] = useState<number>(0)
  const [balanceValue, setBalanceValue] = useState<string>("")
  const [connectingWallet, setConnectingWallet] =
    useState<WalletProvider | null>(null)
  const [eip6963Providers, setEip6963Providers] = useState<
    Record<string, InjectedProvider>
  >({})

  const chainsList = useMemo(() => {
    return chains.length > 0 ? chains : DEFAULT_CHAINS
  }, [chains])

  const curWalletProvider = useMemo(
    () => eip6963Providers[selectedWalletId] ?? null,
    [eip6963Providers, selectedWalletId]
  )

  const wallet = useMemo(() => {
    return WALLETS.find((w) => w.id === selectedWalletId)
  }, [selectedWalletId])

  const isConnected = useMemo(() => {
    return !!account
  }, [account])

  const selectedChain = useMemo(() => {
    return chainsList.find((c) => c.id === selectedChainId) || null
  }, [chainsList, selectedChainId])

  const balance = useMemo(() => {
    if (!selectedChain || !balanceValue || !selectedChain?.decimals) {
      return "0"
    }
    return Number(formatUnits(balanceValue, selectedChain.decimals)).toFixed(3)
  }, [balanceValue, selectedChain])

  const connect = useCallback(
    async (w: WalletProvider) => {
      const { id } = w
      try {
        console.log("eip6963Providers: ", eip6963Providers)
        const provider = eip6963Providers[id]
        if (!provider) {
          alert("请安装钱包")
          return
        }
        setConnectingWallet(w)
        console.log("provider: ", provider)
        const accounts = (await provider.request({
          method: "eth_requestAccounts",
        })) as string[]
        console.log("accounts: ", accounts)
        console.log("provider.chainId: ", provider.chainId)
        const chainId = parseInt(provider.chainId as string, 16)
        setAccount(accounts[0])
        setSelectedWalletId(id)
        setSelectedChainId(chainId)
        localStorage.setItem("miniwallet:lastWalletId", id)
        setConnectingWallet(null)
      } catch (error) {
        console.log("error: ", error)
        const e = error as { code?: number | string; message?: string }
        const errCode = e?.code ?? ""
        const errMsg = e?.message ?? ""
        if (errCode === -32002) {
          alert(`连接已发起，请在扩展中确认连接`)
          return
        }
        alert(
          `Connect failed${errCode && `\n${errCode}`}${errMsg && `\n${errMsg}`}`
        )
        setConnectingWallet(null)
      } finally {
        // setConnectingWallet(null)
      }
    },
    [eip6963Providers]
  )

  const disconnect = useCallback(async () => {
    try {
      if (!curWalletProvider || !selectedWalletId) {
        alert("请安装钱包")
        return
      }
      if (selectedWalletId !== "okx") {
        await curWalletProvider.request({
          method: "wallet_revokePermissions",
          params: [{ eth_accounts: {} }],
        })
      }
    } catch (e) {
      console.error("disconnect error: ", e)
    } finally {
      setAccount("")
      setSelectedWalletId("")
      setSelectedChainId(0)
      localStorage.removeItem("miniwallet:lastWalletId")
    }
  }, [curWalletProvider, selectedWalletId])

  const switchChain = useCallback(
    async (chain: ChainConfig) => {
      if (!curWalletProvider) {
        alert("钱包不存在")
        return
      }
      try {
        await curWalletProvider.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: `0x${chain.id.toString(16)}` }],
        })
        setSelectedChainId(chain.id)
      } catch (switchError) {
        console.log("switchError: ", switchError)
        const e = switchError as { code?: number | string; message?: string }
        const errCode = e?.code ?? ""
        const errMsg = e?.message ?? ""
        alert(
          `Switch failed${errCode && `\n${errCode}`}${errMsg && `\n${errMsg}`}`
        )
      }
    },
    [curWalletProvider]
  )

  const getBalance = useCallback(async () => {
    try {
      if (!account || !curWalletProvider) {
        return
      }
      const balanceRes = await curWalletProvider.request({
        method: "eth_getBalance",
        params: [account, "latest"],
      })
      setBalanceValue(BigInt(balanceRes as string).toString())
    } catch (e) {
      console.error("getBalance error: ", e)
    }
  }, [account, curWalletProvider])

  const value = useMemo<WalletSate>(
    () => ({
      account,
      balance,
      isConnected,
      connectingWallet,
      selectedChain,
      wallet,
      chains: chainsList,
      connect,
      switchChain,
      disconnect,
    }),
    [
      account,
      balance,
      isConnected,
      connectingWallet,
      selectedChain,
      wallet,
      chainsList,
      connect,
      switchChain,
      disconnect,
    ]
  )

  // Get wallet provider (window.ethereum ...)
  useEffect(() => {
    const handler = ((event: CustomEvent) => {
      const { info, provider } = event.detail ?? {}
      const walletId = RDNS_TO_WALLET_ID[info?.rdns]
      if (!walletId || !provider?.request) return
      setEip6963Providers((prev) =>
        prev[walletId] === provider ? prev : { ...prev, [walletId]: provider }
      )
    }) as EventListener

    window.addEventListener("eip6963:announceProvider", handler)
    window.dispatchEvent(new Event("eip6963:requestProvider"))

    return () => {
      window.removeEventListener("eip6963:announceProvider", handler)
      setEip6963Providers({})
    }
  }, [])

  // Get some information
  useEffect(() => {
    if (selectedChainId) {
      getBalance()
    }
  }, [getBalance, selectedChainId])

  useEffect(() => {
    if (
      // !isConnected ||
      !curWalletProvider?.on
    ) {
      return
    }
    const handleChainChanged = (chainId: string) => {
      console.log("ChainChanged chainId: ", chainId)
      setSelectedChainId(parseInt(chainId, 16))
    }
    const handleAccountsChanged = (accounts: Array<string>) => {
      console.log("AccountsChanged accounts: ", accounts)
      setAccount(accounts[0])
    }
    console.log("Listen chainChanged and accountsChanged")
    curWalletProvider.on("chainChanged", handleChainChanged)
    curWalletProvider.on("accountsChanged", handleAccountsChanged)
    return () => {
      console.log("RemoveListener chainChanged and accountsChanged")
      curWalletProvider.removeListener("chainChanged", handleChainChanged)
      curWalletProvider.removeListener("accountsChanged", handleAccountsChanged)
    }
  }, [curWalletProvider])

  // Get balance every 10 seconds
  useEffect(() => {
    if (!account) return
    const timer = setInterval(getBalance, 10000)
    return () => clearInterval(timer)
  }, [account, getBalance])

  // 首次加载，判断是否链接了钱包
  useEffect(() => {
    const lastWalletId = localStorage.getItem("miniwallet:lastWalletId")
    if (!lastWalletId) return

    const provider = eip6963Providers[lastWalletId]
    if (!provider) return // 还没 announce，等下次 effect

    // 利用 闭包 和 cancelled 变量，在该 useEffect 被重新触发时阻止上一轮 useEffect 的异步函数回来后更新数据
    let cancelled = false
    ;(async () => {
      const accounts = (await provider.request({
        method: "eth_accounts",
      })) as string[]

      if (cancelled) return

      if (!accounts?.length) {
        localStorage.removeItem("miniwallet:lastWalletId")
        return
      }

      setAccount(accounts[0])
      setSelectedWalletId(lastWalletId)
      setSelectedChainId(parseInt(provider.chainId as string, 16))
    })()

    return () => {
      cancelled = true
    }
  }, [eip6963Providers])

  return (
    <MiniWalletContext.Provider value={value}>
      {children}
    </MiniWalletContext.Provider>
  )
}
