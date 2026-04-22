# Malaysian Traffic Congestion Predictor

A full-stack web application that predicts traffic congestion levels across Kuala Lumpur and the Klang Valley. The system uses a machine learning model trained on **synthetic data** to classify traffic conditions as Low, Medium, or High congestion.

> **Note:** The dataset used in this project is synthetically generated and does not represent real traffic measurements. It was designed to simulate realistic traffic patterns based on known factors such as peak hours, weather conditions, and location types in KL.

---

## Preview

![Dashboard](dashboard.png)

---

## Project Structure

```
traffic-congestion-predictor/
├── ml/
│   ├── generate_data.py       # generates synthetic dataset (50,000 rows)
│   ├── train.py               # trains Random Forest and XGBoost, saves best model
│   ├── data/
│   │   └── traffic_data.csv   # synthetic dataset (auto-generated)
│   └── models/                # saved model and encoders (auto-generated)
│       ├── best_model.joblib
│       ├── le_weather.joblib
│       ├── le_location.joblib
│       ├── le_road.joblib
│       ├── le_target.joblib
│       └── features.joblib
├── backend/                   # Django + Django REST Framework
│   ├── requirements.txt
│   ├── manage.py
│   ├── config/                # project settings and URL routing
│   └── predictor/             # ML loading, API views, serializers
└── frontend/                  # Next.js + Tailwind CSS + Recharts
    └── src/
        ├── app/               # Next.js app router pages
        ├── components/        # UI components
        └── lib/               # API fetch utilities
```

---

## Dataset

> **The data is fully synthetic.**

The dataset was generated using `ml/generate_data.py` and consists of 50,000 rows simulating traffic conditions in Kuala Lumpur. The congestion level for each row is determined by a rule-based scoring function that factors in:

- **Time of day**: morning peak (7-9 AM) and evening peak (5-8 PM) increase congestion scores
- **Day of week**: weekdays score higher than weekends
- **Weather**: heavy rain adds the most weight, clear skies reduce it
- **Location**: areas like Chow Kit, Damansara, Cheras, and Ampang are weighted as busier
- **Road type**: city streets score higher than highways
- **Public holidays**: slight increase in congestion
- **Random noise**: added to avoid perfectly deterministic patterns

| Feature | Values |
|---|---|
| Locations | Damansara, Chow Kit, Bangsar, Petaling Jaya, Subang Jaya, Shah Alam, Cheras, Ampang, Putrajaya, Cyberjaya, Mont Kiara, Kepong |
| Weather | Clear, Cloudy, Light Rain, Heavy Rain |
| Road Types | Highway, Federal Road, Secondary Road, City Street |
| Target | Low, Medium, High |

---

## Machine Learning

Two classifiers were trained and compared on an 80/20 train-test split:

- **Random Forest** (100 estimators)
- **XGBoost** (100 estimators)

The model with the higher accuracy is saved as `best_model.joblib`. Label encoders for categorical features are also saved separately so the backend can transform API inputs at prediction time.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Data generation | Python, NumPy, pandas |
| ML training | scikit-learn, XGBoost, joblib |
| Backend | Django, Django REST Framework, django-cors-headers |
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Recharts |

---

## Setup and Running

### Prerequisites

- Python 3.10+
- Node.js 18+

### 1. (Optional) Regenerate the dataset and retrain

If `ml/data/` or `ml/models/` are missing, run these from the project root:

```bash
python ml/generate_data.py
python ml/train.py
```

### 2. Backend

```bash
cd backend

python -m venv venv
venv\Scripts\activate        # Windows

pip install -r requirements.txt
python manage.py runserver 8000
```

The server starts on `http://localhost:8000`. On startup it loads the model and precomputes pattern data from the CSV.

### 3. Frontend

```bash
cd frontend

npm install
npm run dev
```

Open `http://localhost:3000`.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/predict/` | Returns congestion level and confidence score |
| GET | `/api/patterns/hour/` | Congestion distribution grouped by hour |
| GET | `/api/patterns/day/` | Congestion distribution grouped by day of week |
| GET | `/api/stats/summary/` | Total records, class counts, peak hour/day/location |

### Example prediction request

```bash
curl -X POST http://localhost:8000/api/predict/ \
  -H "Content-Type: application/json" \
  -d '{
    "hour": 8,
    "day_of_week": 0,
    "is_weekend": 0,
    "is_peak_hour": 1,
    "is_public_holiday": 0,
    "weather": "Heavy Rain",
    "location": "Chow Kit",
    "road_type": "City Street"
  }'
```

### Example response

```json
{
  "congestion_level": "High",
  "confidence": 0.87,
  "probabilities": {
    "High": 0.87,
    "Medium": 0.10,
    "Low": 0.03
  }
}
```

---

## Frontend Features

- **Prediction form**: select hour, day, weather, location, road type, and public holiday status
- **Result card**: colour-coded badge (green = Low, yellow = Medium, red = High) with confidence bar and probability breakdown
- **KPI cards**: most congested hour, day, and location derived from the synthetic dataset
- **Line chart**: congestion distribution across all 24 hours
- **Bar chart**: congestion distribution across all 7 days
