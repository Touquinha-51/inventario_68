from django.urls import path

from . import views

urlpatterns = [
    path("projetos/", views.projetos, name="projetos"),
    path("criar_projeto/", views.criar_projeto, name="criar_projeto"),
    path("editar_projeto/<int:id_projeto>/", views.editar_projeto, name="editar_projeto"),
    path("excluir_projeto/<int:id_projeto>/", views.excluir_projeto, name="excluir_projeto")
]
