"use client"

import type React from "react"

import { useState } from "react"
import { Upload, FileText, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { parseTextFile } from "@/lib/stock-parser"
import type { StockItem } from "@/lib/types"

interface FileUploaderProps {
  onImport: (stocks: StockItem[]) => void
}

export function FileUploader({ onImport }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFile = async (file: File) => {
    setError(null)

    // Validate file type
    if (!file.name.endsWith(".txt") && !file.name.endsWith(".md")) {
      setError("只支持 .txt 或 .md 文件格式")
      return
    }

    try {
      const text = await file.text()
      const stocks = parseTextFile(text)

      if (stocks.length === 0) {
        setError("未能识别到有效的股票数据，请检查文件格式")
        return
      }

      setFileName(file.name)
      onImport(stocks)
    } catch (err) {
      setError("文件解析失败，请检查格式是否正确")
      console.error("[v0] File parsing error:", err)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleFile(file)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  return (
    <div className="space-y-4">
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}
        `}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input type="file" id="file-upload" className="sr-only" accept=".txt,.md" onChange={handleFileInput} />

        <div className="flex flex-col items-center gap-3">
          <div className="p-3 rounded-full bg-primary/10">
            <Upload className="w-6 h-6 text-primary" />
          </div>

          <div>
            <label htmlFor="file-upload" className="cursor-pointer">
              <span className="text-sm font-medium text-primary hover:underline">点击上传文件</span>
            </label>
            <span className="text-sm text-muted-foreground"> 或拖拽到此处</span>
          </div>

          <p className="text-xs text-muted-foreground">支持 .txt 和 .md 格式 (股票名称\t股票代码)</p>
        </div>
      </div>

      {fileName && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText className="w-4 h-4" />
          <span>已上传: {fileName}</span>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="text-xs text-muted-foreground space-y-1">
        <p className="font-medium">文件格式示例:</p>
        <pre className="bg-muted p-2 rounded text-xs">
          {`贵州茅台\t600519
腾讯控股\t00700
宁德时代\t300750`}
        </pre>
      </div>
    </div>
  )
}
