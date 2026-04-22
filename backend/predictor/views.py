import numpy as np
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .serializers import PredictionSerializer
from . import ml_loader


class PredictView(APIView):
    def post(self, request):
        if not ml_loader.is_loaded():
            return Response(
                {'error': 'ML model not yet loaded.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        serializer = PredictionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        model = ml_loader.get('model')
        le_weather = ml_loader.get('le_weather')
        le_location = ml_loader.get('le_location')
        le_road = ml_loader.get('le_road')
        le_target = ml_loader.get('le_target')

        try:
            weather_enc = int(le_weather.transform([data['weather']])[0])
            location_enc = int(le_location.transform([data['location']])[0])
            road_enc = int(le_road.transform([data['road_type']])[0])
        except ValueError as exc:
            return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        features = np.array([[
            data['hour'],
            data['day_of_week'],
            data['is_weekend'],
            data['is_peak_hour'],
            data['is_public_holiday'],
            weather_enc,
            location_enc,
            road_enc,
        ]], dtype=float)

        pred_encoded = int(model.predict(features)[0])
        proba = model.predict_proba(features)[0]
        congestion_level = str(le_target.inverse_transform([pred_encoded])[0])
        confidence = float(proba[pred_encoded])

        probabilities = {
            cls: round(float(p), 4)
            for cls, p in zip(le_target.classes_, proba)
        }

        return Response({
            'congestion_level': congestion_level,
            'confidence': round(confidence, 4),
            'probabilities': probabilities,
        })


class HourPatternView(APIView):
    def get(self, request):
        data = ml_loader.get('hour_pattern')
        if data is None:
            return Response({'error': 'Data not loaded.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(data)


class DayPatternView(APIView):
    def get(self, request):
        data = ml_loader.get('day_pattern')
        if data is None:
            return Response({'error': 'Data not loaded.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(data)


class StatsSummaryView(APIView):
    def get(self, request):
        data = ml_loader.get('stats')
        if data is None:
            return Response({'error': 'Data not loaded.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(data)
