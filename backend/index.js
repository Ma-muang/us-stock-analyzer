const express = require('express');
const cors = require('cors');
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();

const app = express();
app.use(cors());
app.use(express.json());

// 🏢 จัดกลุ่มหุ้นและกองทุน 100 ตัวท็อปของตลาดอเมริกา (โหลดรวดเดียว)
const stockCategories = {
    // 🚀 สายเติบโต / เทคโนโลยี / ชิป / AI (Growth & Tech) - 34 ตัว
    growth: [
        'AAPL', 'NVDA', 'MSFT', 'META', 'GOOGL', 'AMZN', 'TSLA', 'AMD', 'NFLX', 'AVGO', 
        'CRM', 'ADBE', 'INTC', 'CSCO', 'QQQ', 'ARKK', 'SMH', 'MU', 'TXN', 'AMAT', 
        'PANW', 'SNPS', 'CDNS', 'KLAC', 'LRCX', 'NOW', 'CRWD', 'PLTR', 'SNOW', 'MDB', 
        'DDOG', 'NET', 'ZS', 'UBER'
    ],
    // 💰 สายปันผล / คุณค่า / อุปโภคบริโภค (Dividend & Value) - 33 ตัว
    dividend: [
        'KO', 'PEP', 'JNJ', 'XOM', 'PG', 'WMT', 'COST', 'MCD', 'CVX', 'ABBV', 
        'T', 'VZ', 'PFE', 'SCHD', 'JEPI', 'VYM', 'O', 'MO', 'PM', 'MRK', 
        'HD', 'LOW', 'SBUX', 'NKE', 'LMT', 'RTX', 'GD', 'MMM', 'EMR', 'DUK', 
        'SO', 'NEE', 'IBM'
    ],
    // 🏦 สายการเงิน / อุตสาหกรรม / กองทุนดัชนี (Financials & Broad Market) - 33 ตัว
    general: [
        'SPY', 'VOO', 'DIA', 'JPM', 'BAC', 'V', 'MA', 'DIS', 'UNH', 'LLY', 
        'BA', 'CAT', 'WFC', 'C', 'GS', 'MS', 'AXP', 'BLK', 'SCHW', 'GE', 
        'F', 'GM', 'UNP', 'CSX', 'HON', 'DE', 'SYK', 'MDT', 'ISRG', 'TMO', 
        'DHR', 'ABT', 'BMY'
    ]
};

// รวมเป็น 100 ตัวสำหรับแท็บ "ทั้งหมด"
const allTickers = [...stockCategories.growth, ...stockCategories.dividend, ...stockCategories.general];

// ฟังก์ชันสำหรับจัดรูปทรงข้อมูล
const formatQuote = (quote) => ({
    symbol: quote.symbol,
    companyName: quote.longName || quote.shortName || "US Asset",
    price: quote.regularMarketPrice || 0,
    peRatio: quote.trailingPE ? quote.trailingPE.toFixed(1) : '—',
    revenueGrowth: quote.revenueGrowth ? (quote.revenueGrowth * 100).toFixed(1) : '—',
    dividendYield: quote.trailingAnnualDividendYield ? (quote.trailingAnnualDividendYield * 100).toFixed(2) : 0,
    marketCap: quote.marketCap ? `${(quote.marketCap / 1e9).toFixed(1)}B` : '—',
    recommendation: quote.averageAnalystRating ? quote.averageAnalystRating.replace(/_/g, ' ') : 'Hold',
    trendSummary: `📊 อัปเดตล่าสุด: ราคา 52 สัปดาห์สูงสุดอยู่ที่ $${quote.fiftyTwoWeekHigh || '—'} | ปริมาณซื้อขายวันนี้ ${quote.regularMarketVolume?.toLocaleString() || '—'} หน่วย`
});

// 1. Endpoint สำหรับดึงข้อมูลรายตัว (เมื่อพิมพ์ค้นหา)
app.get('/api/stock/:ticker', async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    try {
        const quote = await yahooFinance.quote(ticker);
        if (!quote || !quote.regularMarketPrice) throw new Error("No data");
        res.json(formatQuote(quote));
    } catch (err) {
        res.status(404).json({ detail: `ไม่พบข้อมูลสัญลักษณ์ ${ticker} ในตลาดอเมริกา` });
    }
});

// 2. Endpoint สำหรับดึงกระดานหุ้นชุดใหญ่ 100 ตัว (Bulk Fetching)
app.get('/api/screener', async (req, res) => {
    const strategy = req.query.strategy;
    let selectedTickers = [];
    
    if (strategy === 'growth') {
        selectedTickers = stockCategories.growth;
    } else if (strategy === 'dividend') {
        selectedTickers = stockCategories.dividend;
    } else {
        selectedTickers = allTickers; 
    }

    try {
        // ดึง 100 ตัวพร้อมกัน
        const quotes = await yahooFinance.quote(selectedTickers);
        
        const results = quotes
            .filter(quote => quote && quote.regularMarketPrice)
            .map(quote => formatQuote(quote));

        res.json(results);
    } catch (err) {
        console.error("Bulk fetch error:", err);
        res.status(500).json({ detail: "ไม่สามารถโหลดข้อมูลกระดานหุ้นได้ในขณะนี้" });
    }
});

const PORT = 8000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});