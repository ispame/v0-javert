import type { StockItem, StockAnalysis } from "./types"

/**
 * Generate mock stock analysis data
 * In production, this would call real financial APIs
 */
export function getStockAnalysis(stock: StockItem): StockAnalysis {
  // Generate realistic mock data based on stock code
  const seed = Number.parseInt(stock.code.replace(/\D/g, "")) || 1000

  return {
    stock,
    valuation: generateValuation(stock, seed),
    news: generateNews(stock, seed),
    risk: generateRisk(stock, seed),
  }
}

export { getStockAnalysis as generateStockAnalysis }

function generateValuation(stock: StockItem, seed: number): StockAnalysis["valuation"] {
  const basePrice = (seed % 500) + 50
  const variation = (seed % 30) - 15
  const currentPrice = basePrice + variation

  const fairMin = basePrice - 20
  const fairMax = basePrice + 20

  const pe = ((seed % 40) + 10).toFixed(2)
  const pb = ((seed % 8) + 1).toFixed(2)

  let status: "低估" | "合理" | "高估"
  let riskLevel: "高" | "中" | "低"
  let riskWarning: string

  if (variation < -5) {
    status = "低估"
    riskLevel = "低"
    riskWarning = "当前价格低于合理估值区间，具有一定安全边际。建议关注基本面变化，可考虑逢低布局。"
  } else if (variation > 5) {
    status = "高估"
    riskLevel = "高"
    riskWarning = "当前价格高于合理估值区间，存在回调风险。建议谨慎追高，注意仓位控制。"
  } else {
    status = "合理"
    riskLevel = "中"
    riskWarning = "当前价格处于合理估值区间，风险相对可控。建议持续跟踪业绩表现和市场情绪。"
  }

  return {
    currentPrice: `¥${currentPrice.toFixed(2)}`,
    fairValueRange: `¥${fairMin.toFixed(2)} - ¥${fairMax.toFixed(2)}`,
    pe,
    pb,
    status,
    riskLevel,
    riskWarning,
  }
}

function generateNews(stock: StockItem, seed: number): StockAnalysis["news"] {
  const today = new Date()
  const upcomingEvents: StockAnalysis["news"]["upcomingEvents"] = []
  const recentNews: StockAnalysis["news"]["recentNews"] = []

  // Generate upcoming events
  if (seed % 3 === 0) {
    const reportDate = new Date(today)
    reportDate.setDate(today.getDate() + (seed % 25) + 5)
    upcomingEvents.push({
      date: formatDate(reportDate),
      title: "季度财报发布",
      description: "Q4季度业绩报告预计发布",
    })
  }

  if (seed % 5 === 0) {
    const meetingDate = new Date(today)
    meetingDate.setDate(today.getDate() + (seed % 20) + 10)
    upcomingEvents.push({
      date: formatDate(meetingDate),
      title: "股东大会",
      description: "年度股东大会召开",
    })
  }

  if (seed % 7 === 0) {
    const conferenceDate = new Date(today)
    conferenceDate.setDate(today.getDate() + (seed % 15) + 8)
    upcomingEvents.push({
      date: formatDate(conferenceDate),
      title: "行业峰会",
      description: "参加行业重要峰会活动",
    })
  }

  // Generate recent news
  for (let i = 0; i < 3; i++) {
    const newsDate = new Date(today)
    newsDate.setDate(today.getDate() - i - 1)

    const newsTemplates = [
      `${stock.name}发布最新产品线，市场反应积极，分析师预计将提升公司竞争力。`,
      `机构调研显示，${stock.name}业务稳健增长，核心指标表现超预期。`,
      `${stock.name}获得行业奖项，品牌影响力持续提升，行业地位稳固。`,
      `分析师上调${stock.name}目标价，看好公司长期发展前景和盈利能力。`,
      `${stock.name}公布回购计划，彰显管理层对公司价值的信心。`,
    ]

    recentNews.push({
      date: formatDate(newsDate),
      source: ["财经网", "证券时报", "第一财经", "新浪财经"][seed % 4],
      summary: newsTemplates[(seed + i) % newsTemplates.length],
    })
  }

  return { upcomingEvents, recentNews }
}

function generateRisk(stock: StockItem, seed: number): StockAnalysis["risk"] {
  const abnormalRisk = (seed % 80) + 10

  const triggers: StockAnalysis["risk"]["triggers"] = []

  if (seed % 3 === 0) {
    triggers.push({
      condition: "成交量异常放大",
      description: "近期成交量较历史均值放大2倍以上，需警惕短期波动",
      level: abnormalRisk > 60 ? "高" : "中",
    })
  }

  if (seed % 4 === 0) {
    triggers.push({
      condition: "技术指标超买",
      description: "RSI指标显示超买信号，短期可能面临调整压力",
      level: "中",
    })
  }

  if (seed % 5 === 0) {
    triggers.push({
      condition: "重大公告预期",
      description: "临近重要公告发布时间，市场情绪波动可能加大",
      level: abnormalRisk > 50 ? "中" : "低",
    })
  }

  if (triggers.length === 0) {
    triggers.push({
      condition: "市场情绪稳定",
      description: "当前未检测到明显异常信号，整体风险可控",
      level: "低",
    })
  }

  return {
    abnormalRisk,
    triggers,
  }
}

function formatDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${month}-${day}`
}
