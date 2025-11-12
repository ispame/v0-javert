"use client"

import type React from "react"

import { useState } from "react"
import { ImageIcon, AlertCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { recognizeStocksFromImage } from "@/lib/stock-parser"
import type { StockItem } from "@/lib/types"

interface ImageUploaderProps {
  onImport: (stocks: StockItem[]) => void
}

export function ImageUploader({ onImport }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleImage = async (file: File) => {
    setError(null)

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("只支持图片文件")
      return
    }

    try {
      // Show preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      // Process image
      setIsProcessing(true)
      const stocks = await recognizeStocksFromImage(file)
      setIsProcessing(false)

      if (stocks.length === 0) {
        setError("未能从图片中识别到股票信息")
        return
      }

      onImport(stocks)
    } catch (err) {
      setIsProcessing(false)
      setError("图片识别失败，请重试")
      console.error("[v0] Image recognition error:", err)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleImage(file)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImage(file)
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
        <input type="file" id="image-upload" className="sr-only" accept="image/*" onChange={handleFileInput} />

        {preview ? (
          <div className="space-y-3">
            <img src={preview || "/placeholder.svg"} alt="Preview" className="max-h-48 mx-auto rounded" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPreview(null)
                setError(null)
              }}
            >
              重新上传
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-full bg-primary/10">
              <ImageIcon className="w-6 h-6 text-primary" />
            </div>

            <div>
              <label htmlFor="image-upload" className="cursor-pointer">
                <span className="text-sm font-medium text-primary hover:underline">点击上传截图</span>
              </label>
              <span className="text-sm text-muted-foreground"> 或拖拽到此处</span>
            </div>

            <p className="text-xs text-muted-foreground">支持持仓截图、自选股截图等</p>
          </div>
        )}
      </div>

      {isProcessing && (
        <Alert>
          <Sparkles className="h-4 w-4 animate-pulse" />
          <AlertDescription>正在识别图片中的股票信息...（演示模式：返回示例数据）</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Alert>
        <Sparkles className="h-4 w-4" />
        <AlertDescription className="text-xs">
          当前为演示模式，图片识别功能需要集成OCR服务（如fal.ai）。目前会返回示例数据用于测试。
        </AlertDescription>
      </Alert>
    </div>
  )
}
