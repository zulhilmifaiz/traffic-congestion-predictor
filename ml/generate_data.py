import pandas as pd
import numpy as np
import os

np.random.seed(42)

NUM_RECORDS = 50000

LOCATIONS = [
    "Damansara", "Chow Kit", "Bangsar", "Petaling Jaya",
    "Subang Jaya", "Shah Alam", "Cheras", "Ampang",
    "Putrajaya", "Cyberjaya", "Mont Kiara", "Kepong"
]

WEATHER = ["Clear", "Cloudy", "Light Rain", "Heavy Rain"]

ROAD_TYPES = ["Highway", "Federal Road", "Secondary Road", "City Street"]

PUBLIC_HOLIDAYS = [
    (1, 1), (2, 1), (1, 5), (5, 5), (3, 6), (31, 8),
    (16, 9), (25, 12)
]


def is_public_holiday(day_of_year):
    return 1 if day_of_year % 30 == 0 else 0


def get_congestion_level(hour, day_of_week, weather, location, is_peak, is_holiday, road_type):
    score = 0

    # Peak hours
    if is_peak:
        score += 3

    # Morning peak 7-9am
    if 7 <= hour <= 9:
        score += 2

    # Evening peak 5-8pm
    if 17 <= hour <= 20:
        score += 2

    # Weekday vs weekend
    if day_of_week < 5:
        score += 1
    else:
        score -= 1

    # Weather impact
    if weather == "Heavy Rain":
        score += 3
    elif weather == "Light Rain":
        score += 1

    # Location impact
    if location in ["Damansara", "Chow Kit", "Cheras", "Ampang"]:
        score += 2
    elif location in ["Putrajaya", "Cyberjaya"]:
        score -= 1

    # Road type
    if road_type == "City Street":
        score += 1
    elif road_type == "Highway":
        score -= 1

    # Public holiday
    if is_holiday:
        score += 1

    # Add randomness
    score += np.random.randint(-2, 3)

    if score <= 2:
        return "Low"
    elif score <= 5:
        return "Medium"
    else:
        return "High"


# Generate data
hours = np.random.randint(0, 24, NUM_RECORDS)
days_of_week = np.random.randint(0, 7, NUM_RECORDS)
day_names = ["Monday", "Tuesday", "Wednesday",
             "Thursday", "Friday", "Saturday", "Sunday"]
weather_choices = np.random.choice(
    WEATHER, NUM_RECORDS, p=[0.4, 0.3, 0.2, 0.1])
location_choices = np.random.choice(LOCATIONS, NUM_RECORDS)
road_type_choices = np.random.choice(
    ROAD_TYPES, NUM_RECORDS, p=[0.3, 0.25, 0.25, 0.2])
day_of_year = np.random.randint(1, 366, NUM_RECORDS)

is_peak = ((hours >= 7) & (hours <= 9) & (days_of_week < 5)) | \
          ((hours >= 17) & (hours <= 20) & (days_of_week < 5))

is_holiday = [is_public_holiday(d) for d in day_of_year]

congestion = [
    get_congestion_level(
        hours[i], days_of_week[i], weather_choices[i],
        location_choices[i], is_peak[i], is_holiday[i],
        road_type_choices[i]
    )
    for i in range(NUM_RECORDS)
]

df = pd.DataFrame({
    "hour": hours,
    "day_of_week": days_of_week,
    "day_name": [day_names[d] for d in days_of_week],
    "is_weekend": (days_of_week >= 5).astype(int),
    "is_peak_hour": is_peak.astype(int),
    "is_public_holiday": is_holiday,
    "weather": weather_choices,
    "location": location_choices,
    "road_type": road_type_choices,
    "congestion_level": congestion
})

os.makedirs("ml/data", exist_ok=True)
df.to_csv("ml/data/traffic_data.csv", index=False)

print(f"Generated {NUM_RECORDS} records")
print(f"\nCongestion distribution:")
print(df["congestion_level"].value_counts())
print(f"\nSample data:")
print(df.head())
