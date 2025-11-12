"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { AlertTriangle, Calendar, Newspaper, Activity } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import type { StockItem, StockAnalysis } from "@/lib/types"
import { getStockAnalysis } from "@/lib/stock-analysis"

interface StockAnalysisPanelProps {
  stock: StockItem | null
}

export function StockAnalysisPanel({ stock }: StockAnalysisPanelProps) {
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!stock) {
      setAnalysis(null)
      return
    }

    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      const result = getStockAnalysis(stock)
      setAnalysis(result)
      setLoading(false)
    }, 800)
  }, [stock])

  if (!stock) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <BarChart3Icon className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p className="text-sm">请从列表中选择股票</p>
        <p className="text-xs mt-1">查看估值分析和风险预警</p>
      </div>
    )
  }

  if (loading) {
    return <LoadingSkeleton />
  }

  if (!analysis) return null

  return (
    <ScrollArea className="h-[500px]">
      <div className="space-y-4 pr-4">
        {/* Demo Warning */}
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs">演示模式：数据为模拟生成，仅供参考</AlertDescription>
        </Alert>

        <Tabs defaultValue="valuation" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="valuation">估值</TabsTrigger>
            <TabsTrigger value="news">消息</TabsTrigger>
            <TabsTrigger value="risk">风险</TabsTrigger>
          </TabsList>

          {/* Valuation Tab */}
          <TabsContent value="valuation" className="space-y-4">
            <ValuationSection analysis={analysis} />
          </TabsContent>

          {/* News Tab */}
          <TabsContent value="news" className="space-y-4">
            <NewsSection analysis={analysis} />
          </TabsContent>

          {/* Risk Tab */}
          <TabsContent value="risk" className="space-y-4">
            <RiskSection analysis={analysis} />
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  )
}

function ValuationSection({ analysis }: { analysis: StockAnalysis }) {
  const statusColors = {
    低估: "text-green-600 dark:text-green-400",
    合理: "text-blue-600 dark:text-blue-400",
    高估: "text-red-600 dark:text-red-400",
  }

  return (
    <>
      <div className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">估值状态</span>
          <Badge
            variant={
              analysis.valuation.status === "低估"
                ? "default"
                : analysis.valuation.status === "合理"
                  ? "secondary"
                  : "destructive"
            }
            className="text-xs"
          >
            {analysis.valuation.status}
          </Badge>
        </div>

        <div>
          <div className="text-2xl font-bold">{analysis.valuation.currentPrice}</div>
          <div className="text-xs text-muted-foreground">当前价格</div>
        </div>

        <div className="pt-2 border-t space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">合理估值区间</span>
            <span className="font-medium">{analysis.valuation.fairValueRange}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">市盈率 (PE)</span>
            <span className="font-medium">{analysis.valuation.pe}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">市净率 (PB)</span>
            <span className="font-medium">{analysis.valuation.pb}</span>
          </div>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className={`w-4 h-4 ${getRiskColor(analysis.valuation.riskLevel)}`} />
          <span className="font-medium text-sm">风险等级: {analysis.valuation.riskLevel}</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{analysis.valuation.riskWarning}</p>
      </div>
    </>
  )
}

function NewsSection({ analysis }: { analysis: StockAnalysis }) {
  return (
    <>
      {/* Upcoming Events */}
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">未来30天确定性事件</span>
        </div>
        <div className="space-y-2">
          {analysis.news.upcomingEvents.length > 0 ? (
            analysis.news.upcomingEvents.map((event, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm">
                <div className="w-16 text-xs text-muted-foreground shrink-0">{event.date}</div>
                <div className="flex-1">
                  <div className="font-medium">{event.title}</div>
                  <div className="text-xs text-muted-foreground">{event.description}</div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">暂无确定性事件</p>
          )}
        </div>
      </div>

      {/* Recent News */}
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Newspaper className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">最近3天新闻摘要</span>
        </div>
        <div className="space-y-3">
          {analysis.news.recentNews.map((news, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{news.date}</span>
                <Badge variant="outline" className="text-xs">
                  {news.source}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed">{news.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function RiskSection({ analysis }: { analysis: StockAnalysis }) {
  return (
    <>
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">异动风险预测</span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">明后两天异动概率</span>
            <Badge variant={analysis.risk.abnormalRisk > 50 ? "destructive" : "secondary"}>
              {analysis.risk.abnormalRisk}%
            </Badge>
          </div>

          <div className="pt-3 border-t">
            <div className="text-xs font-medium mb-2 text-muted-foreground">触发条件</div>
            <div className="space-y-2">
              {analysis.risk.triggers.map((trigger, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div
                    className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                      trigger.level === "高" ? "bg-red-500" : trigger.level === "中" ? "bg-yellow-500" : "bg-green-500"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{trigger.condition}</div>
                    <div className="text-xs text-muted-foreground">{trigger.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Alert variant={analysis.risk.abnormalRisk > 50 ? "destructive" : "default"}>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="text-xs">
          {analysis.risk.abnormalRisk > 50
            ? "检测到较高异动风险，建议密切关注市场动态"
            : "当前异动风险较低，但仍需关注市场变化"}
        </AlertDescription>
      </Alert>
    </>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  )
}

function BarChart3Icon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  )
}

function getRiskColor(level: string) {
  switch (level) {
    case "高":
      return "text-red-600 dark:text-red-400"
    case "中":
      return "text-yellow-600 dark:text-yellow-400"
    case "低":
      return "text-green-600 dark:text-green-400"
    default:
      return "text-muted-foreground"
  }
}
