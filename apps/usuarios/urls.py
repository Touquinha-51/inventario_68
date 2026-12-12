from django.urls import path

from . import views

urlpatterns = [
    path("criar_conta/", views.criar_conta, name="criar_conta"),
    path("confirmar_codigo/", views.confirmar_codigo, name="confirmar_codigo"),
    path("reenviar_codigo/", views.reenviar_codigo, name="reenviar_codigo"),
    path("login/", views.funcao_login, name="login"),
    path("perfil/", views.perfil, name="perfil"),
    path("logout/", views.funcao_logout, name="logout"),
    path("mudar_nome/", views.mudar_nome, name="mudar_nome"),
    path("mudar_senha/", views.mudar_senha, name="mudar_senha"),
    path("mudar_email/", views.mudar_email, name="mudar_email"),
    path("confirmar_novo_email", views.confirmar_novo_email, name="confirmar_novo_email")
]
