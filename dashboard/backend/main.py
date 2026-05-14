import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from mcp_client import PortfolioMCPClient

ROOT = Path(__file__).resolve().parent.parent.parent
SERVER_SCRIPT = str(ROOT / "server.py")
CSV_PATH = os.environ.get("PORTFOLIO_CSV_PATH", str(ROOT / "portfolio.csv"))

mcp = PortfolioMCPClient()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await mcp.connect(server_script=SERVER_SCRIPT, csv_path=CSV_PATH)
    yield
    await mcp.disconnect()


app = FastAPI(title="Portfolio Dashboard API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/summary")
async def summary():
    return await mcp.call_tool("get_summary")


@app.get("/api/positions")
async def positions():
    return await mcp.call_tool("get_positions")


@app.get("/api/position/{symbol}")
async def position(symbol: str):
    data = await mcp.call_tool("get_position", {"symbol": symbol})
    if data is None:
        raise HTTPException(status_code=404, detail=f"{symbol} not found")
    return data


@app.get("/api/top-performers")
async def top_performers(limit: int = 5):
    return await mcp.call_tool("get_top_performers", {"limit": limit})
