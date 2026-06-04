from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
CACHE_DIR = DATA_DIR / "cache"
RAW_CSV = DATA_DIR / "work_orders.csv"
INSIGHTS_JSON = CACHE_DIR / "insights.json"

NUM_WORK_ORDERS = 100_000
NUM_PROPERTIES = 8
BUILDINGS_PER_PROPERTY = (3, 5)
UNITS_PER_BUILDING = (40, 80)
FORECAST_HORIZON_MONTHS = 6
RISK_HORIZON_DAYS = 60

ISSUE_TYPES = [
    "HVAC Failure",
    "Plumbing Leak",
    "Electrical Issue",
    "Water Heater Failure",
    "Appliance Malfunction",
    "Pipe Corrosion",
    "Mold Complaint",
    "Temperature Complaint",
    "Pressure Issue",
    "Minor Leak",
    "Door/Lock Issue",
    "Pest Control",
    "Roof Leak",
    "Window Seal Failure",
    "Drain Clog",
]

EQUIPMENT_TYPES = [
    "HVAC Unit",
    "Water Heater",
    "Boiler",
    "Plumbing System",
    "Electrical Panel",
    "Appliance",
    "Roof",
    "Windows",
]

# Issue chains for recurring / root-cause patterns
ISSUE_CHAINS = {
    "Pipe Corrosion": ["Minor Leak", "Plumbing Leak", "Mold Complaint"],
    "Temperature Complaint": ["Pressure Issue", "Water Heater Failure"],
    "Pressure Issue": ["Water Heater Failure"],
    "Minor Leak": ["Plumbing Leak", "Mold Complaint"],
    "HVAC Failure": ["Temperature Complaint"],
}

ISSUE_EQUIPMENT = {
    "HVAC Failure": "HVAC Unit",
    "Temperature Complaint": "HVAC Unit",
    "Water Heater Failure": "Water Heater",
    "Pressure Issue": "Water Heater",
    "Plumbing Leak": "Plumbing System",
    "Pipe Corrosion": "Plumbing System",
    "Minor Leak": "Plumbing System",
    "Drain Clog": "Plumbing System",
    "Electrical Issue": "Electrical Panel",
    "Appliance Malfunction": "Appliance",
    "Roof Leak": "Roof",
    "Window Seal Failure": "Windows",
    "Mold Complaint": "Plumbing System",
    "Door/Lock Issue": "Appliance",
    "Pest Control": "Appliance",
}

NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD = "password"
OPENAI_API_KEY = ""  # set via env OPENAI_API_KEY
