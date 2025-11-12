import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bot, User } from "lucide-react"
import type { StockItem } from "@/lib/types"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  stocks?: StockItem[]
  timestamp: Date
}

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant"

  return (
    <div className={`flex gap-3 ${isAssistant ? "" : "flex-row-reverse"}`}>
      {/* Avatar */}
      <div
        className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
          isAssistant
            ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
            : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
        }`}
      >
        {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div className={`flex-1 ${isAssistant ? "" : "flex justify-end"}`}>
        <Card
          className={`inline-block max-w-[85%] p-4 ${
            isAssistant
              ? "bg-white dark:bg-slate-900"
              : "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900"
          }`}
        >
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          </div>

          {/* Stock badges if present */}
          {message.stocks && message.stocks.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              {message.stocks.map((stock) => (
                <Badge key={stock.code} variant="secondary" className="text-xs">
                  {stock.name} ({stock.code})
                </Badge>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
            {message.timestamp.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
          </p>
        </Card>
      </div>
    </div>
  )
}
