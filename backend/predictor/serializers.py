from rest_framework import serializers

WEATHER_CHOICES = ['Clear', 'Cloudy', 'Light Rain', 'Heavy Rain']
LOCATION_CHOICES = [
    'Damansara', 'Chow Kit', 'Bangsar', 'Petaling Jaya',
    'Subang Jaya', 'Shah Alam', 'Cheras', 'Ampang',
    'Putrajaya', 'Cyberjaya', 'Mont Kiara', 'Kepong',
]
ROAD_TYPE_CHOICES = ['Highway', 'Federal Road', 'Secondary Road', 'City Street']


class PredictionSerializer(serializers.Serializer):
    hour = serializers.IntegerField(min_value=0, max_value=23)
    day_of_week = serializers.IntegerField(min_value=0, max_value=6)
    is_weekend = serializers.IntegerField(min_value=0, max_value=1)
    is_peak_hour = serializers.IntegerField(min_value=0, max_value=1)
    is_public_holiday = serializers.IntegerField(min_value=0, max_value=1)
    weather = serializers.ChoiceField(choices=WEATHER_CHOICES)
    location = serializers.ChoiceField(choices=LOCATION_CHOICES)
    road_type = serializers.ChoiceField(choices=ROAD_TYPE_CHOICES)
