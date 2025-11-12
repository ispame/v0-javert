"use client"

import { useState } from "react"
import { ChatInterface } from "@/components/chat-interface"
import { StockSidebar } from "@/components/stock-sidebar"
import type { StockItem } from "@/lib/types"

export default function Home() {
  const [stocks, setStocks] = useState<StockItem[]>([])
  const [selectedStock, setSelectedStock] = useState<StockItem | null>(null)

  const handleStocksImport = (importedStocks: StockItem[]) => {
    // Merge and deduplicate stocks
    const existingCodes = new Set(stocks.map((s) => s.code))
    const newStocks = importedStocks.filter((s) => !existingCodes.has(s.code))
    setStocks([...stocks, ...newStocks])
  }

  const handleClearAll = () => {
    setStocks([])
    setSelectedStock(null)
  }

  const handleAnalyzeStock = (stock: StockItem) => {
    setSelectedStock(stock)
  }

  const handleStocksAdd = (newStocks: StockItem[]) => {
    const existingCodes = new Set(stocks.map((s) => s.code))
    const uniqueStocks = newStocks.filter((s) => !existingCodes.has(s.code))
    setStocks([...stocks, ...uniqueStocks])
  }

  const handleRemoveStock = (code: string) => {
    setStocks(stocks.filter((s) => s.code !== code))
    if (selectedStock?.code === code) {
      setSelectedStock(null)
    }
  }

  return (
    <main className="flex h-screen bg-slate-50 dark:bg-slate-950">
      {/* Left Sidebar: Stock List & Risk Alerts */}
      <StockSidebar
        stocks={stocks}
        selectedStock={selectedStock}
        onSelectStock={setSelectedStock}
        onRemoveStock={handleRemoveStock}
      />

      {/* Right Side: Chat Interface */}
      <ChatInterface onStocksExtracted={handleStocksAdd} />
    </main>
  )
}
