# 🌿 EcoTrack – Personal Carbon Footprint Analyzer

> Know your carbon impact. Change your future.

---

## 📌 About the Project

🔗Demo link -  https://rahul-2006ra.github.io/Eco-Track-Carbon-Footprint-Analyzer/

EcoTrack is a full-stack web application that helps individuals measure, visualize, and reduce their personal carbon footprint. Users enter their daily habits — travel, electricity, cooking gas, waste, and water — and the app calculates their CO₂ emissions, scores their eco-impact, compares them to global averages, and provides a personalized action plan.

**Who it helps:** Anyone curious about their environmental impact — students, professionals, sustainability advocates, and hackathon judges.

**Real-world use cases:**
- Personal habit tracking and improvement
- Corporate sustainability awareness programs
- School/university environmental campaigns
- Hackathon demos for green-tech tracks

**Why it's great for hackathons:**
- End-to-end working product in a single session
- Real emission factors from IPCC & India MoP data
- Beautiful, responsive UI with live charts
- Extensible for AI tips, IoT data, or gamification

---

## ✨ Features

- **Multi-category Input** — Travel, electricity, cooking gas, waste, water
- **Eco Score (0–100)** — Instant, color-coded sustainability rating
- **Pie & Bar Charts** — Category-wise emission breakdown via Chart.js
- **Weekly Trend** — Simulated 7-day emission trend line chart
- **Global Comparison** — vs. India average & world average
- **Personalized Tips** — Top actionable suggestions per high-emission category
- **Reward Banners** — "You saved X kg CO₂ vs. world average this week!"
- **Responsive Design** — Works on desktop and mobile

---

## 🛠️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Backend    | Python 3.10+, Flask               |
| Frontend   | HTML5, CSS3, JavaScript (ES6+)    |
| Charts     | Chart.js (CDN)                    |
| Fonts      | Google Fonts (Syne + DM Sans)     |
| Data       | JSON-based formula engine (app.py)|

---

## 📁 Folder Structure

```
EcoTrack/
│── static/
│     ├── style.css       # All styles & animations
│     └── script.js       # Chart rendering, API calls, UI logic
│── templates/
│     └── index.html      # Main single-page UI
│── app.py                # Flask backend, calculation engine, tips API
│── requirements.txt      # Python dependencies
│── README.md             # This file
```

---

## 🖼️ Screenshots

```
[Hero Section]         – Dark green header with animated globe
[Input Form]           – Clean form with 6 activity fields
[Eco Score Ring]       – Animated circular score (0–100)
[Pie / Bar Charts]     – Category breakdown visualizations
[Weekly Trend]         – 7-day emission line chart
[Personalized Tips]    – Staggered tip cards with color accents
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip

### Step 1 — Clone or download the project
```bash
git clone https://github.com/yourname/ecotrack.git
cd EcoTrack
```

### Step 2 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 3 — Run the app
```bash
python app.py
```

### Step 4 — Open in browser
```
http://127.0.0.1:5000
```

---

## 🔌 API Endpoints

| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| GET    | `/`              | Serves the main UI                 |
| POST   | `/api/calculate` | Calculates footprint from JSON body|
| GET    | `/api/tips`      | Returns all eco tips by category   |

### Example POST body for `/api/calculate`:
```json
{
  "travel_distance": 25,
  "travel_mode": "car_petrol",
  "electricity_kwh": 8,
  "cooking_gas_kg": 0.3,
  "waste_kg": 0.5,
  "water_liters": 150
}
```

---

## 🚀 Future Improvements

- [ ] User accounts & historical tracking (SQLite/PostgreSQL)
- [ ] AI-powered tip generation via Claude API
- [ ] IoT integration (smart meter data auto-import)
- [ ] Monthly PDF report export
- [ ] Community leaderboard & challenges
- [ ] Offset marketplace integration (tree planting, renewable credits)
- [ ] Mobile app (React Native or PWA)
- [ ] Multi-language support

---

## 📊 Emission Factors Used

| Category       | Factor                        | Source              |
|----------------|-------------------------------|---------------------|
| Petrol Car     | 0.21 kg CO₂/km                | IPCC AR6            |
| Bus            | 0.089 kg CO₂/km               | IPCC AR6            |
| Electric grid  | 0.82 kg CO₂/kWh               | India MoP (2023)    |
| LPG cooking    | 2.983 kg CO₂/kg               | IPCC / PCRA India   |
| Waste          | 0.5 kg CO₂/kg                 | EPA estimates       |
| Water          | 0.001 kg CO₂/liter            | WRI estimates       |

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

*Built with 💚 for a greener planet.*
