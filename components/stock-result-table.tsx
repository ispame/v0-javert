"use client"

import { Download, Trash2, TrendingUp, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { StockItem } from "@/lib/types"

interface StockResultTableProps {
  stocks: StockItem[]
  onClear: () => void
  onAnalyze: (stock: StockItem) => void
  selectedStock: StockItem | null
}

export function StockResultTable({ stocks, onClear, onAnalyze, selectedStock }: StockResultTableProps) {
  const handleDownloadJSON = () => {
    const json = JSON.stringify(stocks, null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `stocks_${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (stocks.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p className="text-sm">暂无数据</p>
        <p className="text-xs mt-1">请从左侧导入股票列表</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button onClick={handleDownloadJSON} variant="outline" size="sm" className="flex-1 bg-transparent">
          <Download className="w-4 h-4 mr-2" />
          导出
        </Button>
        <Button onClick={onClear} variant="outline" size="sm" className="flex-1 bg-transparent">
          <Trash2 className="w-4 h-4 mr-2" />
          清空
        </Button>
      </div>

      <ScrollArea className="h-[500px] rounded-md border">
        <div className="p-2 space-y-2">
          {stocks.map((stock, index) => (
            <button
              key={`${stock.code}-${index}`}
              onClick={() => onAnalyze(stock)}
              className={`
                w-full flex items-center justify-between p-3 rounded-lg transition-all
                ${
                  selectedStock?.code === stock.code
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted/50 hover:bg-muted"
                }
              `}
            >
              <div className="flex-1 text-left">
                <div className="font-medium text-sm">{stock.name}</div>
                <div
                  className={`text-xs font-mono ${selectedStock?.code === stock.code ? "opacity-90" : "text-muted-foreground"}`}
                >
                  {stock.code}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={selectedStock?.code === stock.code ? "secondary" : "default"}
                  className={
                    selectedStock?.code === stock.code ? "bg-primary-foreground/20 text-primary-foreground" : ""
                  }
                >
                  {stock.market}
                </Badge>
                <BarChart3 className="w-4 h-4 opacity-50" />
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>

      <div className="text-xs text-muted-foreground">
        <p className="font-medium mb-1">点击股票查看详细分析</p>
      </div>
    </div>
  )
}
