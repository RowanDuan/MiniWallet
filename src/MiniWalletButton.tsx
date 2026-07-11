import type { MiniWalletButtonProps } from "./types.ts"
import { useMiniWallet } from "./useMiniWallet.ts"
import { WALLETS } from "./constants.ts"
import { useCallback, useEffect, useMemo, useState } from "react"
import disconnectIcon from "./icons/disconnect.svg"
import loadingIcon from "./icons/loading.svg"

export function MiniWalletButton({
  label = "Connect Wallet",
}: MiniWalletButtonProps) {
  const {
    account,
    balance,
    isConnected,
    connectingWallet,
    selectedChain,
    wallet,
    switchChain,
    chains,
    connect,
    disconnect,
  } = useMiniWallet()

  // UI层hook
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [isConnectCalled, setIsConnectCalled] = useState(false)
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [copyLabel, setCopyLabel] = useState("复制地址")

  const accountText = useMemo(() => {
    if (account) {
      return `${account.slice(0, 6)}...${account.slice(-4)}`
    }
    return ""
  }, [account])

  const isUnknowChain = useMemo(() => {
    return isConnected && !selectedChain
  }, [isConnected, selectedChain])

  const openModal = useCallback(() => {
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setIsConnectCalled(false)
    setAccountModalOpen(false)
  }, [])

  const copyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(account)
      setCopyLabel("已复制!")
      setTimeout(() => {
        setCopyLabel("复制地址")
      }, 1000)
    } catch (err) {
      console.error("copy", err)
    }
  }, [account])

  useEffect(() => {
    if (isConnected) {
      closeModal()
    }
  }, [closeModal, isConnected])

  return isConnected ? (
    <section className="inline-flex items-center justify-center text-center">
      {/* Chain list */}
      <select
        value={isUnknowChain ? "unknow" : selectedChain?.id}
        onChange={(e) =>
          switchChain(chains.find((c) => c.id === Number(e.target.value))!)
        }
        className="bg-transparent1 mr-4 cursor-pointer rounded-sm border-none p-1 text-gray-600 outline-none hover:bg-gray-100"
      >
        {chains.map((chain) => (
          <option key={chain.id} value={chain.id}>
            {chain.name}
          </option>
        ))}
        {isUnknowChain && (
          <option key="unknow" value="unknow">
            未知的网络
          </option>
        )}
      </select>
      <div className="flex items-center justify-center rounded-2xl bg-white pr-3 shadow-lg inset-ring-1 shadow-gray-200 inset-ring-gray-100">
        <div
          onClick={() => {
            setAccountModalOpen(true)
          }}
          className="flex cursor-pointer items-center justify-center space-x-2 rounded-l-2xl py-2.5 pr-1 pl-3 hover:bg-gray-50"
        >
          {wallet && (
            <img src={wallet.icon} alt={wallet.name} className="h-6 w-6" />
          )}
          <div className="mr-1">{accountText}</div>
          <span className="text-sm text-gray-400">
            ({balance} {selectedChain?.symbol ?? ""})
          </span>
        </div>
        <button
          className="ml-1 h-6 w-6 cursor-pointer rounded-full"
          onClick={disconnect}
        >
          <img src={disconnectIcon} alt="disconnect" className="h-[22px] w-6" />
        </button>
      </div>

      {/* Account information modal */}
      {accountModalOpen && (
        <div className="z-index-10 fixed top-0 right-0 bottom-0 left-0 bg-[rgba(0,0,0,0.5)]">
          <div className="absolute top-1/2 left-1/2 flex h-auto w-[380px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 rounded-3xl bg-white p-10 pt-5 text-center">
            <div className="mb-[-12px] w-full text-right">
              <button
                className="mr-[-20px] cursor-pointer rounded-full p-1 hover:bg-gray-100"
                onClick={() => {
                  setAccountModalOpen(false)
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-8 w-8"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
            {wallet && (
              <img src={wallet.icon} alt={wallet.name} className="h-16 w-16" />
            )}
            <p>{accountText}</p>
            <div className="mt-2 w-full space-x-10">
              <button
                onClick={copyAddress}
                className="w-[112px] cursor-pointer rounded-xl bg-gray-700 py-2 text-white shadow-md shadow-gray-500/50 outline-none"
              >
                {copyLabel}
              </button>
              <button
                type="button"
                onClick={disconnect}
                className="w-[112px] cursor-pointer rounded-xl bg-red-400 py-2 text-white shadow-md shadow-red-500/50 outline-none"
              >
                断开连接
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  ) : (
    <div>
      {/* Connect Wallet button */}
      <button
        type="button"
        onClick={openModal}
        className="cursor-pointer rounded-xl bg-blue-500 px-4 py-2 text-white shadow-lg shadow-blue-500/50"
      >
        {label}
      </button>

      {/* Wallets list modal */}
      {modalOpen && (
        <div className="z-index-10 fixed top-0 right-0 bottom-0 left-0 bg-[rgba(0,0,0,0.5)]">
          <div className="absolute top-1/2 left-1/2 flex h-auto w-[380px] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-3xl bg-white p-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-2xl font-bold">Connect Wallet</span>
              <button
                type="button"
                aria-label="Close"
                className="cursor-pointer rounded-full p-1 hover:bg-gray-100"
                onClick={closeModal}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-8 w-8"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
            <div className="relative w-full space-y-4">
              {isConnectCalled && connectingWallet && (
                <div className="absolute inset-0 mb-0 flex flex-col items-center justify-center rounded-xl bg-[rgba(255,255,255,0.9)] text-black">
                  <div>正在连接{connectingWallet.name}...</div>
                  <div className="my-1.5 text-xs">请在扩展中确认连接</div>
                  <img
                    src={loadingIcon}
                    alt="spin"
                    className="h-8 w-8 animate-[spin_2s_linear_infinite]"
                  />
                </div>
              )}
              {WALLETS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setIsConnectCalled(true)
                    connect(w)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-gray-300 px-4 py-2 hover:bg-gray-100"
                >
                  <img src={w.icon} alt={w.name} className="h-8 w-8" />
                  <div className="flex flex-col justify-between text-left">
                    <p>{w.name}</p>
                    <span className="text-xs text-gray-500">
                      Connect your {w.name} wallet
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
