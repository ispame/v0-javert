"use client"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { X, AlertTriangle, TrendingUp } from "lucide-react"
import type { StockItem } from "@/lib/types"
import { generateStockAnalysis } from "@/lib/stock-analysis"
import { useMemo } from "react"

interface StockSidebarProps {
  stocks: StockItem[]
  selectedStock: StockItem | null
  onSelectStock: (stock: StockItem) => void
  onRemoveStock: (code: string) => void
}

export function StockSidebar({ stocks, selectedStock, onSelectStock, onRemoveStock }: StockSidebarProps) {
  // Generate analysis for all stocks
  const analyses = useMemo(() => {
    return stocks.map((stock) => ({
      stock,
      analysis: generateStockAnalysis(stock),
    }))
  }, [stocks])

  // Calculate high-risk stocks
  const highRiskStocks = analyses.filter((a) => a.analysis.valuation.riskLevel === "高").length

  return (
    <aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Javert 股票监控</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          共 {stocks.length} 只股票 {highRiskStocks > 0 && `· ${highRiskStocks} 只高风险`}
        </p>
      </div>

      {/* Risk Summary */}
      {highRiskStocks > 0 && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 border-b border-red-200 dark:border-red-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-900 dark:text-red-100">高风险提醒</p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                检测到 {highRiskStocks} 只股票存在异动风险，建议关注
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stock List */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {stocks.length === 0 ? (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500">
              <p className="text-sm">暂无股票</p>
              <p className="text-xs mt-1">在右侧对话框输入或上传</p>
            </div>
          ) : (
            analyses.map(({ stock, analysis }) => (
              <Card
                key={stock.code}
                className={`p-3 cursor-pointer transition-all hover:shadow-md ${
                  selectedStock?.code === stock.code
                    ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950/20"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
                onClick={() => onSelectStock(stock)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-sm text-slate-900 dark:text-slate-50 truncate">{stock.name}</h3>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {stock.market}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stock.code}</p>

                    {/* Risk Indicators */}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge
                        variant={
                          analysis.valuation.riskLevel === "高"
                            ? "destructive"
                            : analysis.valuation.riskLevel === "中"
                              ? "default"
                              : "secondary"
                        }
                        className="text-xs"
                      >
                        {analysis.valuation.riskLevel}风险
                      </Badge>
                      <Badge
                        variant={
                          analysis.valuation.status === "低估"
                            ? "default"
                            : analysis.valuation.status === "高估"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-xs"
                      >
                        {analysis.valuation.status}
                      </Badge>
                      {analysis.risk.abnormalRisk > 60 && (
                        <span className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                          <TrendingUp className="h-3 w-3" />
                          {analysis.risk.abnormalRisk}%
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemoveStock(stock.code)
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Selected Stock Detail Preview */}
      {selectedStock && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">当前选中</p>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            {selectedStock.name} ({selectedStock.code})
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">在右侧对话中查看详细分析</p>
        </div>
      )}
    </aside>
  )
}
