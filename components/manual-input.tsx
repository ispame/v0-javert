"use client"

import { useState } from "react"
import { KeyboardIcon, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { parseManualInput } from "@/lib/stock-parser"
import type { StockItem } from "@/lib/types"

interface ManualInputProps {
  onImport: (stocks: StockItem[]) => void
}

export function ManualInput({ onImport }: ManualInputProps) {
  const [input, setInput] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleImport = () => {
    setError(null)

    if (!input.trim()) {
      setError("请输入股票名称或代码")
      return
    }

    try {
      const stocks = parseManualInput(input)

      if (stocks.length === 0) {
        setError("未能识别到有效的股票信息")
        return
      }

      onImport(stocks)
      setInput("")
    } catch (err) {
      setError("解析失败，请检查输入格式")
      console.error("[v0] Manual input parsing error:", err)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          placeholder="输入股票名称或代码，用逗号、空格或换行分隔&#10;例如: 贵州茅台, 600519, 腾讯控股, 00700"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-h-32 font-mono text-sm"
        />
      </div>

      <Button onClick={handleImport} className="w-full" size="lg">
        <KeyboardIcon className="w-4 h-4 mr-2" />
        导入股票
      </Button>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="text-xs text-muted-foreground space-y-1">
        <p className="font-medium">支持格式:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>股票代码: 600519, 300750, 00700</li>
          <li>股票名称: 贵州茅台, 宁德时代, 腾讯控股</li>
          <li>混合输入: 贵州茅台 600519 腾讯控股</li>
        </ul>
      </div>
    </div>
  )
}
