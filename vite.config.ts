import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import dts from "vite-plugin-dts"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

const rootDir = fileURLToPath(new URL(".", import.meta.url))

/** 库构建时在 JS 入口自动 import 同目录 CSS，使用者无需再手动引入样式 */
function injectCssIntoLibEntry(): Plugin {
  return {
    name: "inject-css-into-lib-entry",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const cssFile = Object.keys(bundle).find((name) => name.endsWith(".css"))
      const jsChunk = Object.values(bundle).find(
        (item) => item.type === "chunk" && item.isEntry
      )
      if (!cssFile || !jsChunk || jsChunk.type !== "chunk") return
      jsChunk.code = `import "./${cssFile}";\n${jsChunk.code}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const plugins = [react(), tailwindcss()]

  // 本地 Demo / Vercel 预览站：走应用模式（入口 index.html → dev/main.tsx）
  if (command === "serve" || mode === "demo") {
    return {
      plugins,
      ...(mode === "demo"
        ? {
            build: {
              outDir: "dist-demo",
              emptyOutDir: true,
            },
          }
        : {}),
    }
  }

  // 发布构建：打 JS 库 + 抽出组件 CSS + 生成类型声明
  return {
    plugins: [
      ...plugins,
      dts({
        include: ["src"],
        exclude: ["src/**/*.css"],
        tsconfigPath: resolve(rootDir, "tsconfig.app.json"),
        bundleTypes: true,
        insertTypesEntry: true,
      }),
      injectCssIntoLibEntry(),
    ],
    publicDir: false,
    build: {
      emptyOutDir: true,
      // 交给消费方打包器压缩，避免二次 minify 干扰排查
      minify: false,
      lib: {
        entry: resolve(rootDir, "src/index.ts"),
        name: "MiniWallet",
        formats: ["es"],
        fileName: "miniwallet",
      },
      rollupOptions: {
        external: ["react", "react-dom", "react/jsx-runtime"],
        output: {
          // 样式文件输出为 dist/miniwallet.css
          assetFileNames: "miniwallet[extname]",
        },
      },
    },
  }
})
