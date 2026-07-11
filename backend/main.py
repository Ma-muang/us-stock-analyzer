from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests

app = FastAPI()

# อนุญาตให้ Frontend ยิงดึงข้อมูลได้
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ⚠️ ใช้ API Key สาธิต "demo" ของ FMP (ดึงได้เฉพาะหุ้น AAPL เท่านั้น)
# หากต้องการใช้ค้นหาหุ้นทุกตัวในอนาคต สามารถนำ API Key จริงมาเปลี่ยนตรงนี้ได้ครับ
FMP_API_KEY = "demo" 
BASE_URL = "https://financialmodelingprep.com/api/v3"

@app.get("/api/stock/{ticker}")
def get_stock_details(ticker: str):
    ticker = ticker.upper()
    
    # 1. ดึงข้อมูลโปรไฟล์บริษัท
    profile_url = f"{BASE_URL}/profile/{ticker}?apikey={FMP_API_KEY}"
    profile_res = requests.get(profile_url).json()
    
    if not profile_res:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลหุ้น หรือ API Key แบบ Demo ค้นหาตัวนี้ไม่ได้")
        
    # 2. ดึงข้อมูลคำแนะนำนักวิเคราะห์
    rec_url = f"{BASE_URL}/analyst-stock-recommendations/{ticker}?apikey={FMP_API_KEY}"
    rec_res = requests.get(rec_url).json()
    
    recommendation = rec_res[0] if rec_res else {
        "analystConsensusBuy": 0, 
        "analystConsensusHold": 0, 
        "analystConsensusSell": 0,
        "consensus": "ไม่มีข้อมูลคำแนะนำ"
    }

    return {
        "symbol": profile_res[0].get("symbol"),
        "companyName": profile_res[0].get("companyName"),
        "price": profile_res[0].get("price"),
        "changesPercentage": profile_res[0].get("changesPercentage"),
        "description": profile_res[0].get("description"),
        "recommendation": {
            "buy": recommendation.get("analystConsensusBuy"),
            "hold": recommendation.get("analystConsensusHold"),
            "sell": recommendation.get("analystConsensusSell"),
            "summary": recommendation.get("consensus")
        }
    }