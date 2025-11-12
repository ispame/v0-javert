"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Paperclip, Loader2 } from "lucide-react"
import type { StockItem } from "@/lib/types"
import { parseManualInput, recognizeStocksFromImage, parseTextFile } from "@/lib/stock-parser"
import { ChatMessage } from "@/components/chat-message"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  stocks?: StockItem[]
  timestamp: Date
}

interface ChatInterfaceProps {
  onStocksExtracted: (stocks: StockItem[]) => void
}

export function ChatInterface({ onStocksExtracted }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "你好！我是 Javert，你的智能股票分析助手。\n\n你可以：\n• 直接输入股票名称或代码\n• Ctrl+V 粘贴持仓截图\n• 点击📎上传股票列表文件\n\n我会帮你识别股票并进行分析。",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Handle paste event for images
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return

      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          e.preventDefault()
          const file = item.getAsFile()
          if (file) {
            await handleImageUpload(file)
          }
        }
      }
    }

    document.addEventListener("paste", handlePaste)
    return () => document.removeEventListener("paste", handlePaste)
  }, [])

  const addMessage = (role: "user" | "assistant", content: string, stocks?: StockItem[]) => {
    const message: Message = {
      id: Date.now().toString(),
      role,
      content,
      stocks,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, message])
    return message
  }

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return

    const userInput = input.trim()
    setInput("")
    setIsProcessing(true)

    // Add user message
    addMessage("user", userInput)

    // Process input to extract stocks
    try {
      const extractedStocks = parseManualInput(userInput)

      if (extractedStocks.length > 0) {
        onStocksExtracted(extractedStocks)
        addMessage(
          "assistant",
          `已识别 ${extractedStocks.length} 只股票：\n${extractedStocks.map((s) => `• ${s.name} (${s.code})`).join("\n")}\n\n已添加到左侧列表中，点击可查看详细分析。`,
          extractedStocks,
        )
      } else {
        addMessage(
          "assistant",
          "未能识别到股票信息，请输入有效的股票名称或代码。\n\n例如：贵州茅台、600519、腾讯控股、00700",
        )
      }
    } catch (error) {
      addMessage("assistant", "处理出错，请重试。")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    addMessage("user", `📎 上传文件: ${file.name}`)

    try {
      if (file.type.startsWith("image/")) {
        await handleImageUpload(file)
      } else if (file.type === "text/plain" || file.name.endsWith(".md")) {
        const text = await file.text()
        const extractedStocks = parseTextFile(text)

        if (extractedStocks.length > 0) {
          onStocksExtracted(extractedStocks)
          addMessage(
            "assistant",
            `已从文件中识别 ${extractedStocks.length} 只股票，已添加到左侧列表。`,
            extractedStocks,
          )
        } else {
          addMessage("assistant", "文件中未找到有效的股票数据，请确保格式为：股票名称\\t股票代码")
        }
      } else {
        addMessage("assistant", "不支持的文件格式，请上传 .txt、.md 或图片文件。")
      }
    } catch (error) {
      addMessage("assistant", "文件处理失败，请重试。")
    } finally {
      setIsProcessing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleImageUpload = async (file: File) => {
    try {
      addMessage("user", `🖼️ 图片已粘贴，正在识别...`)

      const extractedStocks = await recognizeStocksFromImage(file)

      if (extractedStocks.length > 0) {
        onStocksExtracted(extractedStocks)
        addMessage(
          "assistant",
          `已从截图中识别 ${extractedStocks.length} 只股票：\n${extractedStocks.map((s) => `• ${s.name} (${s.code})`).join("\n")}\n\n已添加到左侧列表。\n\n⚠️ 当前使用模拟数据，生产环境需接入 OCR 服务。`,
          extractedStocks,
        )
      } else {
        addMessage("assistant", "未能从图片中识别到股票信息。")
      }
    } catch (error) {
      addMessage("assistant", "图片识别失败，请重试。")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">股票分析对话</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">输入股票信息或粘贴截图快速识别</p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-6" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {isProcessing && (
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">处理中...</span>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => fileInputRef.current?.click()} disabled={isProcessing}>
              <Paperclip className="h-4 w-4" />
            </Button>

            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入股票名称、代码，或 Ctrl+V 粘贴截图..."
              className="min-h-[60px] max-h-[200px] resize-none"
              disabled={isProcessing}
            />

            <Button onClick={handleSend} disabled={!input.trim() || isProcessing} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            按 Enter 发送，Shift+Enter 换行 · 支持粘贴图片识别
          </p>
        </div>
      </div>

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" accept=".txt,.md,image/*" onChange={handleFileUpload} className="hidden" />
    </div>
  )
}
