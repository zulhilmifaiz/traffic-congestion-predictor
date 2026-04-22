from django.urls import path
from .views import PredictView, HourPatternView, DayPatternView, StatsSummaryView

urlpatterns = [
    path('predict/', PredictView.as_view()),
    path('patterns/hour/', HourPatternView.as_view()),
    path('patterns/day/', DayPatternView.as_view()),
    path('stats/summary/', StatsSummaryView.as_view()),
]
