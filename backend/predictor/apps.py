from django.apps import AppConfig


class PredictorConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'predictor'

    def ready(self):
        try:
            from django.conf import settings
            from .ml_loader import load_artifacts
            load_artifacts(settings.ML_MODELS_DIR, settings.DATA_CSV_PATH)
            print('Models loaded successfully.')
        except Exception as exc:
            print(f'Warning: failed to load models: {exc}')
