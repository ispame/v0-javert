# Javert 股票分析工具 - 后端API接口文档

## 概述

本文档描述了 Javert 股票分析工具所需的后端 API 接口规范。目前前端使用模拟数据，待后端实现后可直接对接。

**版本**: v1.0  
**基础URL**: `https://api.javert.com` (待定)  
**认证方式**: Bearer Token (可选，视业务需求)

---

## 1. OCR 图片识别接口

### 1.1 识别股票持仓截图

**端点**: `POST /api/ocr/recognize-stocks`

**描述**: 上传持仓截图或自选股截图，识别并提取股票名称和代码。

**请求参数**:

\`\`\`json
{
  "image": "base64编码的图片字符串",
  "imageType": "持仓截图 | 自选股截图"
}
\`\`\`

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": [
    {
      "name": "贵州茅台",
      "code": "600519",
      "market": "A股",
      "confidence": 0.95
    },
    {
      "name": "腾讯控股",
      "code": "00700",
      "market": "港股",
      "confidence": 0.92
    }
  ],
  "message": "识别成功",
  "timestamp": "2025-01-11T10:30:00Z"
}
\`\`\`

**错误响应**:

\`\`\`json
{
  "success": false,
  "error": {
    "code": "OCR_FAILED",
    "message": "图片识别失败，请上传清晰的截图"
  },
  "timestamp": "2025-01-11T10:30:00Z"
}
\`\`\`

**状态码**:
- `200`: 成功
- `400`: 请求参数错误
- `500`: 服务器错误

---

## 2. 股票数据查询接口

### 2.1 获取股票基本信息

**端点**: `GET /api/stocks/{code}`

**描述**: 根据股票代码获取基本信息。

**路径参数**:
- `code`: 股票代码（例如: 600519, 00700）

**查询参数**:
- `market`: 市场类型（A股 | 港股），可选

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": {
    "code": "600519",
    "name": "贵州茅台",
    "market": "A股",
    "industry": "白酒",
    "currentPrice": 1680.50,
    "changePercent": 1.2,
    "marketCap": 2100000000000,
    "peRatio": 35.6,
    "pbRatio": 12.8,
    "volume": 1234567,
    "updateTime": "2025-01-11T15:00:00Z"
  }
}
\`\`\`

### 2.2 批量查询股票信息

**端点**: `POST /api/stocks/batch`

**描述**: 批量查询多只股票的基本信息。

**请求参数**:

\`\`\`json
{
  "stocks": [
    { "code": "600519", "market": "A股" },
    { "code": "00700", "market": "港股" }
  ]
}
\`\`\`

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": [
    {
      "code": "600519",
      "name": "贵州茅台",
      "currentPrice": 1680.50,
      "changePercent": 1.2,
      "peRatio": 35.6,
      "pbRatio": 12.8
    },
    {
      "code": "00700",
      "name": "腾讯控股",
      "currentPrice": 385.20,
      "changePercent": -0.5,
      "peRatio": 18.3,
      "pbRatio": 3.2
    }
  ]
}
\`\`\`

---

## 3. 估值分析接口

### 3.1 获取股票估值分析

**端点**: `GET /api/analysis/valuation/{code}`

**描述**: 获取股票的估值分析，包括合理价格区间、风险等级等。

**路径参数**:
- `code`: 股票代码

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": {
    "code": "600519",
    "name": "贵州茅台",
    "currentPrice": 1680.50,
    "valuation": {
      "fairValueLow": 1500.00,
      "fairValueHigh": 1800.00,
      "status": "合理估值",
      "statusCode": "fair"
    },
    "metrics": {
      "peRatio": 35.6,
      "peIndustryAvg": 32.5,
      "pbRatio": 12.8,
      "pbIndustryAvg": 10.2,
      "roe": 28.5,
      "debtRatio": 0.15
    },
    "riskLevel": "中",
    "riskScore": 45,
    "warnings": [
      "当前市盈率略高于行业平均水平",
      "估值处于历史较高位置"
    ],
    "updateTime": "2025-01-11T16:00:00Z"
  }
}
\`\`\`

**估值状态码**:
- `undervalued`: 低估
- `fair`: 合理估值
- `overvalued`: 高估

**风险等级**:
- `高`: 风险分数 > 60
- `中`: 风险分数 30-60
- `低`: 风险分数 < 30

---

## 4. 新闻与事件追踪接口

### 4.1 获取未来30天确定性事件

**端点**: `GET /api/news/upcoming-events/{code}`

**描述**: 获取股票未来30天的确定性事件（财报发布、股东大会、产业会议等）。

**路径参数**:
- `code`: 股票代码

**查询参数**:
- `days`: 查询天数（默认30天）

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": {
    "code": "600519",
    "name": "贵州茅台",
    "events": [
      {
        "date": "2025-01-28",
        "type": "财报发布",
        "title": "2024年年度报告",
        "importance": "高",
        "description": "公司将发布2024年年度财务报告"
      },
      {
        "date": "2025-02-05",
        "type": "产业会议",
        "title": "全国春季糖酒会",
        "importance": "中",
        "description": "公司将参加第110届全国糖酒商品交易会"
      }
    ],
    "updateTime": "2025-01-11T16:00:00Z"
  }
}
\`\`\`

**事件类型**:
- `财报发布`: earnings
- `股东大会`: shareholder_meeting
- `产业会议`: industry_conference
- `分红派息`: dividend
- `重大公告`: announcement

### 4.2 获取最近3天新闻摘要

**端点**: `GET /api/news/recent/{code}`

**描述**: 获取股票最近3天的新闻摘要。

**路径参数**:
- `code`: 股票代码

**查询参数**:
- `days`: 查询天数（默认3天）
- `limit`: 每天新闻数量限制（默认5条）

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": {
    "code": "600519",
    "name": "贵州茅台",
    "news": [
      {
        "date": "2025-01-11",
        "title": "贵州茅台股价创历史新高",
        "summary": "贵州茅台今日盘中股价突破1700元，创历史新高...",
        "source": "新浪财经",
        "sentiment": "positive",
        "url": "https://example.com/news/123"
      },
      {
        "date": "2025-01-10",
        "title": "白酒行业复苏明显",
        "summary": "多家券商研报显示，白酒行业景气度回升...",
        "source": "证券时报",
        "sentiment": "positive",
        "url": "https://example.com/news/124"
      }
    ],
    "updateTime": "2025-01-11T16:00:00Z"
  }
}
\`\`\`

**情感分析标识**:
- `positive`: 正面
- `neutral`: 中性
- `negative`: 负面

---

## 5. 风险预测接口

### 5.1 预测股票异动风险

**端点**: `GET /api/analysis/risk-prediction/{code}`

**描述**: 预测股票明天或后天是否有严重异动风险，并给出触发条件。

**路径参数**:
- `code`: 股票代码

**查询参数**:
- `days`: 预测天数（1=明天, 2=后天，默认2）

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": {
    "code": "600519",
    "name": "贵州茅台",
    "predictions": [
      {
        "date": "2025-01-12",
        "riskLevel": "中",
        "abnormalProbability": 35,
        "direction": "上涨",
        "triggers": [
          {
            "condition": "成交量突破",
            "description": "成交量超过20日均量150%",
            "probability": 40,
            "impact": "中"
          },
          {
            "condition": "技术突破",
            "description": "股价突破前期高点1685元",
            "probability": 30,
            "impact": "高"
          }
        ],
        "technicalIndicators": {
          "rsi": 68.5,
          "macd": "金叉",
          "volumeRatio": 1.25,
          "support": 1650.00,
          "resistance": 1720.00
        }
      },
      {
        "date": "2025-01-13",
        "riskLevel": "低",
        "abnormalProbability": 15,
        "direction": "震荡",
        "triggers": []
      }
    ],
    "warnings": [
      "注意：财报发布前波动可能加剧",
      "当前RSI处于超买区间"
    ],
    "updateTime": "2025-01-11T16:00:00Z"
  }
}
\`\`\`

**异动方向**:
- `上涨`: up
- `下跌`: down
- `震荡`: volatile

**触发条件影响等级**:
- `高`: 可能导致5%以上波动
- `中`: 可能导致3-5%波动
- `低`: 可能导致1-3%波动

---

## 6. 文件解析接口

### 6.1 解析股票列表文件

**端点**: `POST /api/parse/file`

**描述**: 解析上传的 .md 或 .txt 文件，提取股票列表。

**请求参数**:

\`\`\`json
{
  "fileContent": "股票名称\t股票代码\n贵州茅台\t600519\n腾讯控股\t00700",
  "fileType": "txt | md"
}
\`\`\`

**响应示例**:

\`\`\`json
{
  "success": true,
  "data": [
    {
      "name": "贵州茅台",
      "code": "600519",
      "market": "A股"
    },
    {
      "name": "腾讯控股",
      "code": "00700",
      "market": "港股"
    }
  ],
  "stats": {
    "total": 2,
    "valid": 2,
    "invalid": 0
  }
}
\`\`\`

---

## 通用规范

### 错误响应格式

所有接口的错误响应遵循统一格式：

\`\`\`json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": {}
  },
  "timestamp": "2025-01-11T16:00:00Z"
}
\`\`\`

### 常见错误码

| 错误码 | 描述 | HTTP状态码 |
|--------|------|-----------|
| `INVALID_STOCK_CODE` | 无效的股票代码 | 400 |
| `STOCK_NOT_FOUND` | 股票不存在 | 404 |
| `OCR_FAILED` | OCR识别失败 | 500 |
| `RATE_LIMIT_EXCEEDED` | 请求频率超限 | 429 |
| `UNAUTHORIZED` | 未授权访问 | 401 |
| `INTERNAL_ERROR` | 内部服务错误 | 500 |
| `DATA_NOT_AVAILABLE` | 数据暂不可用 | 503 |

### 请求头

推荐的请求头设置：

\`\`\`
Content-Type: application/json
Accept: application/json
Authorization: Bearer {token}  // 如需认证
X-Request-ID: {唯一请求ID}     // 用于追踪
\`\`\`

### 分页参数（如适用）

\`\`\`
?page=1          // 页码，从1开始
&pageSize=20     // 每页数量，默认20，最大100
\`\`\`

### 数据更新频率

| 数据类型 | 更新频率 |
|---------|---------|
| 实时行情 | 实时（有延迟） |
| 估值分析 | 每日收盘后更新 |
| 新闻数据 | 每小时更新 |
| 风险预测 | 每日更新 |
| 事件日历 | 每日更新 |

---

## 推荐的第三方数据源

### A股数据
- **Tushare Pro**: https://tushare.pro/ (推荐，数据全面)
- **东方财富API**: https://www.eastmoney.com/
- **新浪财经API**: http://finance.sina.com.cn/

### 港股数据
- **富途API**: https://openapi.futunn.com/
- **雪球API**: https://xueqiu.com/
- **Wind**: https://www.wind.com.cn/

### OCR服务
- **fal.ai**: https://fal.ai/ (已集成支持)
- **阿里云OCR**: https://ai.aliyun.com/ocr
- **百度OCR**: https://ai.baidu.com/tech/ocr

### 新闻数据
- **财联社API**: https://www.cls.cn/
- **金融界**: http://www.jrj.com.cn/
- **证券时报**: http://www.stcn.com/

---

## 开发建议

1. **缓存策略**: 建议使用 Redis 缓存实时数据，减少外部API调用
2. **限流保护**: 实现接口限流，防止过度请求
3. **数据校验**: 严格校验股票代码格式（A股6位数字，港股5位数字）
4. **异步处理**: OCR和批量查询建议使用异步任务队列
5. **监控告警**: 对关键接口添加监控和异常告警
6. **文档更新**: API变更时及时更新本文档

---

**文档最后更新**: 2025-01-11  
**维护者**: 后端开发团队
