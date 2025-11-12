export interface StockItem {
  name: string
  code: string
  market: "A股" | "港股"
}

export interface StockAnalysis {
  stock: StockItem
  valuation: {
    currentPrice: string
    fairValueRange: string
    pe: string
    pb: string
    status: "低估" | "合理" | "高估"
    riskLevel: "高" | "中" | "低"
    riskWarning: string
  }
  news: {
    upcomingEvents: Array<{
      date: string
      title: string
      description: string
    }>
    recentNews: Array<{
      date: string
      source: string
      summary: string
    }>
  }
  risk: {
    abnormalRisk: number
    triggers: Array<{
      condition: string
      description: string
      level: "高" | "中" | "低"
    }>
  }
}
