import type { StockItem } from "./types"

/**
 * Parse text file with flexible format support:
 * - Stock name only
 * - Stock code only
 * - Name and code (tab or comma separated)
 * - Multiple separators: \t, comma, newline, space
 * - Continuous stock names without separators
 */
export function parseTextFile(text: string): StockItem[] {
  const stocks: StockItem[] = []
  const stockDatabase = getStockDatabase()

  const continuousStocks = extractContinuousStockNames(text, stockDatabase)
  if (continuousStocks.length > 0) {
    return continuousStocks
  }

  const lines = text.split(/\n/).filter((line) => line.trim())

  for (const line of lines) {
    const lineStocks = extractContinuousStockNames(line, stockDatabase)
    if (lineStocks.length > 0) {
      stocks.push(...lineStocks)
      continue
    }

    if (line.includes("\t")) {
      const parts = line.split("\t").map((p) => p.trim())
      if (parts.length >= 2) {
        const [name, code] = parts
        const stock = createStockItem(name, code)
        if (stock) {
          stocks.push(stock)
          continue
        }
      }
    }

    if (line.includes(",") || line.includes("，")) {
      const parts = line.split(/[,，]/).map((p) => p.trim())
      if (parts.length >= 2) {
        const [name, code] = parts
        const stock = createStockItem(name, code)
        if (stock) {
          stocks.push(stock)
          continue
        }
      }
    }

    const token = line.trim()
    if (!token) continue

    if (/^\d{6}$/.test(token) || /^\d{5}$/.test(token)) {
      const foundStock = stockDatabase.find((s) => s.code === token || s.code.replace(/^0+/, "") === token)
      if (foundStock) {
        stocks.push(foundStock)
      } else {
        stocks.push({
          name: `股票-${token}`,
          code: token,
          market: token.length === 6 ? "A股" : "港股",
        })
      }
    } else {
      const foundStock = stockDatabase.find((s) => s.name.includes(token) || token.includes(s.name))
      if (foundStock) {
        stocks.push(foundStock)
      }
    }
  }

  return stocks
}

/**
 * Parse manual input (comma, space, or newline separated)
 */
export function parseManualInput(input: string): StockItem[] {
  // Split by common separators
  const tokens = input
    .split(/[,，\s\n]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)

  const stocks: StockItem[] = []
  const stockDatabase = getStockDatabase()

  for (const token of tokens) {
    // Check if it's a stock code
    if (/^\d{6}$/.test(token) || /^\d{5}$/.test(token)) {
      const stock = stockDatabase.find((s) => s.code === token || s.code === token + ".HK")
      if (stock) {
        stocks.push(stock)
      } else {
        // Create stock with code only
        stocks.push({
          name: token,
          code: token,
          market: token.length === 6 ? "A股" : "港股",
        })
      }
    } else {
      // Try to find by name
      const stock = stockDatabase.find((s) => s.name.includes(token) || token.includes(s.name))
      if (stock) {
        stocks.push(stock)
      }
    }
  }

  return stocks
}

/**
 * Mock OCR recognition (would use fal.ai or similar in production)
 */
export async function recognizeStocksFromImage(file: File): Promise<StockItem[]> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  // Return mock data for demonstration
  return [
    { name: "贵州茅台", code: "600519", market: "A股" },
    { name: "宁德时代", code: "300750", market: "A股" },
    { name: "腾讯控股", code: "00700", market: "港股" },
    { name: "阿里巴巴", code: "09988", market: "港股" },
  ]
}

/**
 * Create stock item with market detection
 */
function createStockItem(name: string, code: string): StockItem | null {
  const cleanCode = code.replace(/\.HK$/i, "")

  // A-share: 6-digit number
  if (/^\d{6}$/.test(cleanCode)) {
    return { name, code: cleanCode, market: "A股" }
  }

  // Hong Kong: 5-digit number
  if (/^\d{5}$/.test(cleanCode)) {
    return { name, code: cleanCode, market: "港股" }
  }

  return null
}

/**
 * Mock stock database for name-to-code mapping
 */
function getStockDatabase(): StockItem[] {
  return [
    // A股
    { name: "贵州茅台", code: "600519", market: "A股" },
    { name: "宁德时代", code: "300750", market: "A股" },
    { name: "比亚迪", code: "002594", market: "A股" },
    { name: "中国平安", code: "601318", market: "A股" },
    { name: "招商银行", code: "600036", market: "A股" },
    { name: "五粮液", code: "000858", market: "A股" },
    { name: "隆基绿能", code: "601012", market: "A股" },
    { name: "药明康德", code: "603259", market: "A股" },
    { name: "江西铜业", code: "600362", market: "A股" },
    { name: "兴发集团", code: "600141", market: "A股" },
    { name: "长光华芯", code: "688048", market: "A股" },

    // 港股
    { name: "腾讯控股", code: "00700", market: "港股" },
    { name: "阿里巴巴", code: "09988", market: "港股" },
    { name: "美团", code: "03690", market: "港股" },
    { name: "小米集团", code: "01810", market: "港股" },
    { name: "京东集团", code: "09618", market: "港股" },
    { name: "比亚迪股份", code: "01211", market: "港股" },
    { name: "中国移动", code: "00941", market: "港股" },
    { name: "建设银行", code: "00939", market: "港股" },
  ]
}

/**
 * Extract continuous stock names without separators
 * Example: "江西铜业兴发集团长光华芯" -> ["江西铜业", "兴发集团", "长光华芯"]
 */
function extractContinuousStockNames(text: string, stockDatabase: StockItem[]): StockItem[] {
  const found: StockItem[] = []
  let remainingText = text.trim()

  // Sort by name length (longest first) to match longer names first
  const sortedDatabase = [...stockDatabase].sort((a, b) => b.name.length - a.name.length)

  while (remainingText.length > 0) {
    let matched = false

    for (const stock of sortedDatabase) {
      if (remainingText.startsWith(stock.name)) {
        found.push(stock)
        remainingText = remainingText.slice(stock.name.length)
        matched = true
        break
      }
    }

    // If no match found, skip one character and continue
    if (!matched) {
      remainingText = remainingText.slice(1)
    }
  }

  return found
}
