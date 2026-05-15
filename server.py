from fastmcp import FastMCP
from portfolio_parser import load_positions

mcp = FastMCP("portfolio")


@mcp.tool()
def get_positions() -> list[dict]:
    """Return all portfolio holdings."""
    return load_positions()


@mcp.tool()
def get_summary() -> dict:
    """Return total portfolio value, total gain/loss, and today's gain/loss."""
    positions = load_positions()
    total_value = sum(p["Current Value"] or 0 for p in positions)
    total_gain_loss = sum(p["Total Gain/Loss Dollar"] or 0 for p in positions)
    today_gain_loss = sum(p["Today's Gain/Loss Dollar"] or 0 for p in positions)
    return {
        "total_value": round(total_value, 2),
        "total_gain_loss_dollar": round(total_gain_loss, 2),
        "today_gain_loss_dollar": round(today_gain_loss, 2),
        "position_count": len(positions),
    }


@mcp.tool()
def get_position(symbol: str) -> dict | None:
    """Return details for a single holding by ticker symbol."""
    positions = load_positions()
    symbol = symbol.upper().strip()
    for p in positions:
        if p["Symbol"].upper() == symbol:
            return p
    return None


@mcp.tool()
def get_top_performers(limit: int = 3) -> list[dict]:
    """Return top holdings sorted by total gain/loss percent, descending."""
    positions = load_positions()
    sortable = [p for p in positions if p["Total Gain/Loss Percent"] is not None]
    sortable.sort(key=lambda p: p["Total Gain/Loss Percent"], reverse=True)
    return sortable[:limit]


if __name__ == "__main__":
    mcp.run(transport="stdio")
