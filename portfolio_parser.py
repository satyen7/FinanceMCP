import csv
import os
import re

PORTFOLIO_CSV_PATH = os.environ.get("PORTFOLIO_CSV_PATH", "./portfolio.csv")

NUMERIC_FIELDS = [
    "Quantity",
    "Last Price",
    "Last Price Change",
    "Current Value",
    "Today's Gain/Loss Dollar",
    "Today's Gain/Loss Percent",
    "Total Gain/Loss Dollar",
    "Total Gain/Loss Percent",
    "Percent Of Account",
    "Cost Basis Total",
    "Average Cost Basis",
]

EXPECTED_COLUMNS = [
    "Account Number",
    "Account Name",
    "Symbol",
    "Description",
    "Quantity",
    "Last Price",
    "Last Price Change",
    "Current Value",
    "Today's Gain/Loss Dollar",
    "Today's Gain/Loss Percent",
    "Total Gain/Loss Dollar",
    "Total Gain/Loss Percent",
    "Percent Of Account",
    "Cost Basis Total",
    "Average Cost Basis",
    "Type",
]


def _clean_numeric(value: str) -> float | None:
    if not value or value.strip() == "--":
        return None
    cleaned = re.sub(r"[$%+,]", "", value.strip())
    try:
        return float(cleaned)
    except ValueError:
        return None


def load_positions(csv_path: str = PORTFOLIO_CSV_PATH) -> list[dict]:
    positions = []
    with open(csv_path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        for row in reader:
            symbol = (row.get("Symbol") or "").strip()
            if not symbol or symbol.startswith('"'):
                continue
            # Skip footer/disclaimer rows that lack the expected columns
            if "Account Number" not in row and "Symbol" not in row:
                continue
            position = {}
            for col in EXPECTED_COLUMNS:
                raw = row.get(col, "").strip()
                if col in NUMERIC_FIELDS:
                    position[col] = _clean_numeric(raw)
                else:
                    position[col] = raw
            positions.append(position)
    return positions
