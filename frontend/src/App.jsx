import React, { useState, useEffect } from 'react';

export default function App() {
  const [ticker, setTicker] = useState('');
  const [screenedStocks, setScreenedStocks] = useState([]);
  const [strategy, setStrategy] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedStock, setExpandedStock] = useState(null);

  // States สำหรับควบคุม UI Interactions (Hover / Focus)
  const [hoveredTab, setHoveredTab] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isButtonHovered, setIsButtonHovered] = useState(false);
  const [hoveredRow, setHoveredRow] = useState(null);

  // ฟังก์ชันดึงข้อมูลหุ้นแนะนำตามแท็บที่เลือก
  const fetchScreenedStocks = async (selectedStrategy) => {
    try {
      const response = await fetch(`http://localhost:8000/api/screener?strategy=${selectedStrategy}`);
      if (response.ok) {
        const data = await response.json();
        setScreenedStocks(data);
        setExpandedStock(null); // รีเซ็ตการกางกล่องข้อมูลเมื่อเปลี่ยนแท็บ
      }
    } catch (err) {
      console.error("Error fetching screened stocks:", err);
    }
  };

  useEffect(() => {
    fetchScreenedStocks(strategy);
  }, [strategy]);

  // ฟังก์ชันค้นหาหุ้นหรือกองทุนใดๆ ก็ได้ในตลาดอเมริกา
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!ticker) return;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`http://localhost:8000/api/stock/${ticker}`);
      if (!response.ok) throw new Error('ไม่พบชื่อหุ้นหรือกองทุนนี้ (กรุณาใช้ตัวย่อภาษาอังกฤษ เช่น SPY, QQQ, AAPL, NVDA)');
      const data = await response.json();
      setScreenedStocks([data]);
      setExpandedStock(data.symbol); // กางรายละเอียดของตัวที่ค้นหาออกมาดูทันที
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ฟังก์ชันสำหรับเปิด-ปิดกล่องรายละเอียดเมื่อคลิกที่ชื่อหุ้น
  const toggleExpand = (symbol) => {
    setExpandedStock(expandedStock === symbol ? null : symbol);
  };

  const colors = {
    bgMain: '#f8fafc',
    bgCard: '#ffffff',
    textDark: '#0f172a',
    textMuted: '#64748b',
    primary: '#1e3a8a',
    primaryLight: '#3b82f6',
    border: '#e2e8f0'
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.bgMain, color: colors.textDark, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', padding: '4rem 2rem', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: '920px', margin: '0 auto' }}>
        
        {/* Header */}
        <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ padding: '6px 16px', borderRadius: '99px', backgroundColor: '#eff6ff', color: colors.primaryLight, fontSize: '0.85rem', fontWeight: '600', marginBottom: '1rem', display: 'inline-block' }}>
            US All-Market Realtime Hub
          </div>
          <h1 style={{ fontSize: '2.6rem', fontWeight: '850', margin: '0 0 0.5rem 0', letterSpacing: '-0.03em', background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            US Stock & Fund Selector
          </h1>
          <p style={{ color: colors.textMuted, margin: 0, fontSize: '1rem' }}>
            พิมพ์ชื่อย่อหุ้นหรือกองทุน ETF (เช่น SPY, QQQ, DIA, AAPL, TSLA) เพื่อดูราคาและข้อมูลสดจากตลาดจริง
          </p>
        </header>
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '14px', backgroundColor: colors.bgCard, padding: '10px 12px', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.01)', border: isSearchFocused ? `1px solid ${colors.primaryLight}` : `1px solid ${colors.border}`, marginBottom: '2.5rem', transition: 'all 0.3s ease', alignItems: 'center' }}>
          <span style={{ paddingLeft: '10px' }}>🔍</span>
          <input
            type="text"
            placeholder="ค้นหาหุ้นหรือกองทุน เช่น TSLA, SPY, QQQ, SCHD..."
            value={ticker}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            onChange={(e) => setTicker(e.target.value)}
            style={{ flex: 1, padding: '12px 6px', border: 'none', outline: 'none', fontSize: '1.05rem', backgroundColor: 'transparent' }}
          />
          <button type="submit" disabled={loading} onMouseEnter={() => setIsButtonHovered(true)} onMouseLeave={() => setIsButtonHovered(false)} style={{ padding: '14px 32px', background: colors.primary, color: '#ffffff', border: 'none', borderRadius: '14px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s', transform: isButtonHovered ? 'translateY(-1px)' : 'none' }}>
            {loading ? 'กำลังดึงข้อมูล...' : 'ค้นหาข้อมูลสด'}
          </button>
        </form>

        {error && <div style={{ color: '#ef4444', padding: '16px 20px', background: '#fef2f2', borderRadius: '16px', marginBottom: '2.5rem', border: `1px solid #fee2e2`, fontWeight: '500' }}>⚠️ {error}</div>}

        {/* Watchlist Board */}
        <div style={{ backgroundColor: colors.bgCard, borderRadius: '24px', padding: '2.5rem', boxShadow: '0 20px 40px rgba(15, 23, 42, 0.01)', border: `1px solid ${colors.border}` }}>
          
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem', backgroundColor: '#f1f5f9', padding: '6px', borderRadius: '14px', width: 'fit-content' }}>
            {[
              { id: 'all', label: '🌐 ยอดนิยมทั้งหมด' }, 
              { id: 'growth', label: '🚀 หุ้น/กองทุนเติบโต' }, 
              { id: 'dividend', label: '💰 หุ้น/กองทุนปันผล' }
            ].map(tab => (
              <button key={tab.id} onClick={() => setStrategy(tab.id)} onMouseEnter={() => setHoveredTab(tab.id)} onMouseLeave={() => setHoveredTab(null)} style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', backgroundColor: strategy === tab.id ? colors.bgCard : (hoveredTab === tab.id ? 'rgba(255,255,255,0.5)' : 'transparent'), color: strategy === tab.id ? colors.primary : colors.textMuted, fontWeight: '600', fontSize: '0.92rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* List Rendering */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {screenedStocks.map((stock) => {
              const isExpanded = expandedStock === stock.symbol;
              const isRowHovered = hoveredRow === stock.symbol;

              return (
                <div key={stock.symbol} onMouseEnter={() => setHoveredRow(stock.symbol)} onMouseLeave={() => setHoveredRow(null)} style={{ border: `1px solid ${isExpanded ? colors.primaryLight : colors.border}`, borderRadius: '16px', backgroundColor: isExpanded ? '#f8fafc' : (isRowHovered ? '#f1f5f9' : colors.bgCard), transition: 'all 0.2s ease', overflow: 'hidden' }}>
                  
                  {/* แถวหลักแสดงผลเฉพาะ ชื่อหุ้น และ ราคาตามเงื่อนไขมินิมอล */}
                  <div onClick={() => toggleExpand(stock.symbol)} style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: '800', color: colors.primary, minWidth: '85px' }}>{stock.symbol}</span>
                      <span style={{ color: colors.textDark, fontWeight: '600', fontSize: '1rem' }}>{stock.companyName}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: '700', color: colors.textDark }}>${Number(stock.price).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                      <span style={{ fontSize: '0.9rem', color: colors.textMuted, transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>▼</span>
                    </div>
                  </div>

                  {/* กล่องข้อมูลเชิงลึกที่จะกางออกเมื่อโดนคลิกเท่านั้น */}
                  {isExpanded && (
                    <div style={{ padding: '0 24px 24px 24px', borderTop: `1px solid ${colors.border}`, backgroundColor: '#ffffff' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px', marginTop: '20px' }}>
                        <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.78rem', color: colors.textMuted, marginBottom: '4px' }}>P/E Ratio</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: '700' }}>{stock.peRatio}</div>
                        </div>
                        <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.78rem', color: colors.textMuted, marginBottom: '4px' }}>การเติบโตรายได้</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: '700' }}>{stock.revenueGrowth !== '—' ? `${stock.revenueGrowth}%` : '—'}</div>
                        </div>
                        <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.78rem', color: colors.textMuted, marginBottom: '4px' }}>ปันผล (Yield)</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: '700', color: '#3b82f6' }}>{stock.dividendYield > 0 ? `${stock.dividendYield}%` : '0.00%'}</div>
                        </div>
                        <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.78rem', color: colors.textMuted, marginBottom: '4px' }}>ขนาดสินทรัพย์</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: '700' }}>{stock.marketCap}</div>
                        </div>
                      </div>

                      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ backgroundColor: '#f0fdf4', padding: '14px', borderRadius: '12px', borderLeft: `4px solid #10b981`, fontSize: '0.9rem', lineHeight: '1.5', color: '#1e293b' }}>
                          {stock.trendSummary}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '0.88rem', color: colors.textMuted, fontWeight: '500' }}>คำแนะนำเฉลี่ยจากตลาดวอลล์สตรีท:</span>
                          <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: '700', textTransform: 'uppercase', backgroundColor: '#e0f2fe', color: '#0369a1' }}>
                            {stock.recommendation}
                          </span>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}