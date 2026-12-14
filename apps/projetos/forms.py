from .models import Projeto
from django import forms
from django.db import models


class CriarProjeto(forms.ModelForm):


    class Meta:
        model = Projeto
        fields = [
            "titulo",
            "descricao",
            "imagem",
        ]

OPCOES_BOOLEANO = [(True, "Em andamento"), (False, "Finalizado"),]

class EditarProjeto(forms.ModelForm):
    ativo = forms.TypedChoiceField(
        choices=OPCOES_BOOLEANO,
        coerce=lambda x: x == "True",
        widget=forms.RadioSelect(attrs={"style": "color: white;"}),
        label="Status",
    )


    class Meta:
        model = Projeto
        fields = [
            "titulo",
            "descricao",
            "imagem",
            "ativo"
        ]