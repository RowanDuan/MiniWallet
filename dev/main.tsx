import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { MiniWalletProvider } from "../src"

createRoot(document.getElementById("root")!).render(
  <MiniWalletProvider
  // chains={[
  //   {
  //     id: 137,
  //     name: "Polygon",
  //     symbol: "MATIC",
  //     decimals: 18,
  //   },
  // ]}
  >
    <App />
  </MiniWalletProvider>
)
