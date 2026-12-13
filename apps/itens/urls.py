from django.urls import path

from . import views

urlpatterns = [
    path("inventario/", views.inventario, name="inventario"),
    path("inventario/buscar/", views.buscar_item, name="buscar_item"),
    path("criar_item/", views.criar_item, name="criar_item"),
    path("editar_item/<int:id_item>/", views.editar_item, name="editar_item"),
    path("excluir_item/<int:id_item>/", views.excluir_item, name="excluir_item")
]
