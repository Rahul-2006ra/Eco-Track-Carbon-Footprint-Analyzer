from flask import Flask, render_template, request, jsonify
import json
from datetime import datetime, timedelta
import random

app = Flask(__name__)

# Carbon emission factors (kg CO2 per unit)
EMISSION_FACTORS = {
    "travel": {
        "car_petrol": 0.21,      # per km
        "car_diesel": 0.17,      # per km
        "motorcycle": 0.11,     # per km
        "bus": 0.089,           # per km
        "train": 0.041,         # per km
        "flight": 0.255,        # per km
        "ev": 0.053,            # per km (grid-average)
        "bicycle": 0.0,         # per km
        "walk": 0.0,            # per km
    },
    "electricity": 0.82,        # kg CO2 per kWh (India grid average)
    "cooking_gas": 2.983,       # kg CO2 per kg LPG
    "waste": 0.5,               # kg CO2 per kg waste
    "water": 0.001,             # kg CO2 per liter
}

# Global averages (kg CO2 per day)
GLOBAL_AVERAGES = {
    "world": 13.0,
    "india": 5.0,
    "usa": 36.0,
    "eu": 19.0,
}

# Eco tips by category
TIPS = {
    "travel": [
        "Switch to public transport for daily commutes — it can cut travel emissions by up to 70%.",
        "Consider carpooling with colleagues. Sharing rides halves your per-person footprint.",
        "For distances under 5 km, walking or cycling is zero-emission and great for health.",
        "If you're planning a vehicle upgrade, an EV can save ~1.5 tonnes CO₂ annually.",
        "Combine errands into single trips to reduce total distance driven.",
    ],
    "electricity": [
        "Switch to LED bulbs — they use 75% less energy than incandescents.",
        "Unplug devices on standby. Phantom loads account for up to 10% of home electricity use.",
        "Set your AC to 24–26°C instead of 18°C. Each degree saves ~6% on cooling energy.",
        "Run washing machines and dishwashers with full loads only.",
        "Consider installing solar panels — they can offset 80–100% of household electricity.",
    ],
    "cooking_gas": [
        "Use pressure cookers to reduce cooking time and gas consumption by up to 50%.",
        "Match burner size to pot size — wasted heat is wasted gas.",
        "Cover pots while cooking to retain heat and cook faster.",
        "Consider an induction cooktop for energy-efficient cooking with zero direct emissions.",
        "Meal prep in batches to cook less frequently and save gas.",
    ],
    "waste": [
        "Compost kitchen waste to divert up to 30% of household garbage from landfills.",
        "Buy in bulk to reduce packaging waste significantly.",
        "Carry reusable bags, bottles, and containers to cut single-use plastic.",
        "Repair electronics and clothing instead of discarding them.",
        "Donate or sell items you no longer need instead of throwing them away.",
    ],
    "water": [
        "Fix leaky taps — a dripping faucet can waste 3,000+ liters per month.",
        "Install a low-flow showerhead to cut water use by 40%.",
        "Collect and reuse grey water for garden irrigation.",
        "Run the dishwasher only when full, saving water and energy.",
        "Take 5-minute showers instead of baths to save up to 150 liters per session.",
    ],
}

def calculate_eco_score(total_daily_kg):
    """Calculate Eco Score from 0–100 based on daily carbon footprint."""
    india_avg = GLOBAL_AVERAGES["india"]
    if total_daily_kg <= 0:
        return 100
    # Score 100 = 0 kg, Score 0 = 3× India average or more
    max_bad = india_avg * 3
    score = max(0, 100 - (total_daily_kg / max_bad) * 100)
    return round(score, 1)

def get_score_label(score):
    if score >= 80:
        return "Eco Champion 🌿"
    elif score >= 60:
        return "Green Warrior 🌱"
    elif score >= 40:
        return "Conscious Citizen 🌍"
    elif score >= 20:
        return "Needs Improvement ⚠️"
    else:
        return "High Impact 🔴"

def generate_weekly_trend(base_footprint):
    """Simulate a weekly trend with slight daily variation."""
    trend = []
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    for i, day in enumerate(days):
        variation = random.uniform(0.8, 1.2)
        trend.append({
            "day": day,
            "value": round(base_footprint * variation, 2)
        })
    return trend

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/calculate", methods=["POST"])
def calculate():
    data = request.get_json()

    # --- Travel ---
    travel_km = float(data.get("travel_distance", 0))
    travel_mode = data.get("travel_mode", "car_petrol")
    travel_factor = EMISSION_FACTORS["travel"].get(travel_mode, 0.21)
    travel_emission = travel_km * travel_factor

    # --- Electricity ---
    electricity_kwh = float(data.get("electricity_kwh", 0))
    electricity_emission = electricity_kwh * EMISSION_FACTORS["electricity"]

    # --- Cooking Gas ---
    gas_kg = float(data.get("cooking_gas_kg", 0))
    gas_emission = gas_kg * EMISSION_FACTORS["cooking_gas"]

    # --- Waste ---
    waste_kg = float(data.get("waste_kg", 0))
    waste_emission = waste_kg * EMISSION_FACTORS["waste"]

    # --- Water ---
    water_liters = float(data.get("water_liters", 0))
    water_emission = water_liters * EMISSION_FACTORS["water"]

    # --- Total ---
    total = travel_emission + electricity_emission + gas_emission + waste_emission + water_emission
    total = round(total, 3)

    # --- Eco Score ---
    eco_score = calculate_eco_score(total)
    score_label = get_score_label(eco_score)

    # --- Comparisons ---
    india_avg = GLOBAL_AVERAGES["india"]
    world_avg = GLOBAL_AVERAGES["world"]
    saved_vs_world = round(world_avg - total, 2)

    # --- Tips (pick 2 per high-emission category) ---
    selected_tips = []
    category_scores = {
        "travel": travel_emission,
        "electricity": electricity_emission,
        "cooking_gas": gas_emission,
        "waste": waste_emission,
        "water": water_emission,
    }
    sorted_categories = sorted(category_scores, key=category_scores.get, reverse=True)
    for cat in sorted_categories[:3]:
        tips_pool = TIPS.get(cat, [])
        selected_tips.extend(random.sample(tips_pool, min(2, len(tips_pool))))

    # --- Weekly Trend ---
    weekly_trend = generate_weekly_trend(total)

    return jsonify({
        "total_emission": total,
        "breakdown": {
            "Travel": round(travel_emission, 3),
            "Electricity": round(electricity_emission, 3),
            "Cooking Gas": round(gas_emission, 3),
            "Waste": round(waste_emission, 3),
            "Water": round(water_emission, 3),
        },
        "eco_score": eco_score,
        "score_label": score_label,
        "comparisons": {
            "india_avg": india_avg,
            "world_avg": world_avg,
            "saved_vs_world": saved_vs_world,
            "vs_india": round(total - india_avg, 2),
        },
        "tips": selected_tips,
        "weekly_trend": weekly_trend,
        "unit": "kg CO₂",
    })

@app.route("/api/tips", methods=["GET"])
def get_all_tips():
    return jsonify(TIPS)

if __name__ == "__main__":
    app.run(debug=True)
