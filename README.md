# FinanceMCP — Portfolio MCP Server

An MCP server that exposes your Fidelity brokerage portfolio to any MCP-compatible client (Cursor, Claude Desktop, etc.).

## Requirements

- Python 3.11+
- A Fidelity CSV export saved locally

## Install

```bash
pip install -e .
```

Or with `uv`:

```bash
uv pip install -e .
```

## CSV Export

1. Log in to Fidelity and navigate to **Accounts & Trade → Portfolio**.
2. Click **Download** and choose **"Comma-Separated Values (CSV)"**.
3. Save the file — the default path the server expects is `./portfolio.csv`.

The CSV must contain these columns (Fidelity's default export includes all of them):

```
Account Number, Account Name, Symbol, Description, Quantity, Last Price,
Last Price Change, Current Value, Today's Gain/Loss Dollar,
Today's Gain/Loss Percent, Total Gain/Loss Dollar, Total Gain/Loss Percent,
Percent Of Account, Cost Basis Total, Average Cost Basis, Type
```

## Run

```bash
# Uses ./portfolio.csv by default
python server.py

# Custom CSV path
PORTFOLIO_CSV_PATH=/path/to/my-export.csv python server.py
```

## MCP Tools

| Tool | Description | Input |
|---|---|---|
| `get_positions` | All holdings | — |
| `get_summary` | Total value, total G/L, today's G/L | — |
| `get_position` | Details for one ticker | `symbol: str` |
| `get_top_performers` | Holdings ranked by total G/L % | `limit: int` (default 3) |

## Dashboard

A web dashboard (React + FastAPI) that calls the MCP server tools over stdio.

### Install dashboard dependencies

```bash
# Python backend
pip install -e ".[dashboard]"

# Node frontend
cd dashboard/frontend
npm install
```

### Run

Open two terminals from the repo root:

**Terminal 1 — FastAPI backend**

```bash
cd dashboard/backend
PORTFOLIO_CSV_PATH=/absolute/path/to/portfolio.csv uvicorn main:app --reload
```

The API is available at `http://localhost:8000/api/`.

**Terminal 2 — Vite dev server**

```bash
cd dashboard/frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### Dashboard features

- **Summary cards** — total portfolio value, total G/L $, today's G/L $, position count
- **Top performers chart** — horizontal bar chart of the top 5 holdings by total return %, colour-coded green/red
- **Largest positions** — proportional bar showing each holding's share of total value
- **All positions table** — fully sortable, filterable by symbol or name; all monetary columns colour-coded

### Architecture

```
browser  →  Vite dev server (port 5173)
                  ↓ /api proxy
             FastAPI (port 8000)
                  ↓ MCP stdio client
             server.py (spawned as subprocess)
                  ↓
             parser.py → portfolio.csv
```

---

## Cursor Integration

Add the following to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "portfolio": {
      "command": "python",
      "args": ["/absolute/path/to/FinanceMCP/server.py"],
      "env": {
        "PORTFOLIO_CSV_PATH": "/absolute/path/to/portfolio.csv"
      }
    }
  }
}
```

Replace `/absolute/path/to/FinanceMCP/` with the actual directory where you cloned this repo, and set `PORTFOLIO_CSV_PATH` to wherever you saved your Fidelity CSV export.
