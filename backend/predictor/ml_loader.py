from pathlib import Path
import joblib
import pandas as pd

_artifacts: dict = {}

DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
ALL_LEVELS = ['High', 'Low', 'Medium']


def load_artifacts(models_dir: Path, data_path: Path) -> None:
    global _artifacts

    if _artifacts:
        return

    model = joblib.load(models_dir / 'best_model.joblib')
    le_weather = joblib.load(models_dir / 'le_weather.joblib')
    le_location = joblib.load(models_dir / 'le_location.joblib')
    le_road = joblib.load(models_dir / 'le_road.joblib')
    le_target = joblib.load(models_dir / 'le_target.joblib')
    features = joblib.load(models_dir / 'features.joblib')

    df = pd.read_csv(data_path)

    # Hour pattern
    hour_grp = (
        df.groupby('hour')['congestion_level']
        .value_counts(normalize=True)
        .unstack(fill_value=0.0)
    )
    for col in ALL_LEVELS:
        if col not in hour_grp.columns:
            hour_grp[col] = 0.0

    hour_pattern = [
        {
            'hour': int(h),
            'Low': round(float(hour_grp.loc[h, 'Low']) * 100, 2),
            'Medium': round(float(hour_grp.loc[h, 'Medium']) * 100, 2),
            'High': round(float(hour_grp.loc[h, 'High']) * 100, 2),
        }
        for h in sorted(hour_grp.index)
    ]

    # Day pattern
    day_grp = (
        df.groupby('day_of_week')['congestion_level']
        .value_counts(normalize=True)
        .unstack(fill_value=0.0)
    )
    for col in ALL_LEVELS:
        if col not in day_grp.columns:
            day_grp[col] = 0.0

    day_pattern = [
        {
            'day': DAY_NAMES[int(dow)],
            'day_of_week': int(dow),
            'Low': round(float(day_grp.loc[dow, 'Low']) * 100, 2),
            'Medium': round(float(day_grp.loc[dow, 'Medium']) * 100, 2),
            'High': round(float(day_grp.loc[dow, 'High']) * 100, 2),
        }
        for dow in sorted(day_grp.index)
    ]

    # Summary stats
    total = len(df)
    class_dist = df['congestion_level'].value_counts().to_dict()

    high_by_hour = df.groupby('hour')['congestion_level'].apply(lambda x: (x == 'High').mean())
    most_congested_hour = int(high_by_hour.idxmax())

    high_by_day = df.groupby('day_of_week')['congestion_level'].apply(lambda x: (x == 'High').mean())
    most_congested_day = DAY_NAMES[int(high_by_day.idxmax())]

    high_by_location = df.groupby('location')['congestion_level'].apply(lambda x: (x == 'High').mean())
    most_congested_location = str(high_by_location.idxmax())

    _artifacts = {
        'model': model,
        'le_weather': le_weather,
        'le_location': le_location,
        'le_road': le_road,
        'le_target': le_target,
        'features': features,
        'hour_pattern': hour_pattern,
        'day_pattern': day_pattern,
        'stats': {
            'total_records': total,
            'class_distribution': {k: int(v) for k, v in class_dist.items()},
            'most_congested_hour': most_congested_hour,
            'most_congested_day': most_congested_day,
            'most_congested_location': most_congested_location,
        },
    }


def get(key: str):
    return _artifacts.get(key)


def is_loaded() -> bool:
    return bool(_artifacts)
