from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .api_views import ItemViewSet

router = DefaultRouter()
router.register(r'', ItemViewSet, basename='itens')

urlpatterns = [
    path('', include(router.urls)),
]