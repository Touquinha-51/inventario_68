from django.urls import path

from . import views

urlpatterns = [
    path("inventario/", views.inventario, name="inventario"),
    path("criar_item/", views.criar_item, name="criar_item"),
    path("editar_item/<int:item_id>/", views.editar_item, name="editar_item"),
    path("excluir_item/<int:item_id>/", views.excluir_item, name="excluir_item")
]
