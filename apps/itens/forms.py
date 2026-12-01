from .models import Item
from django import forms
from django.db import models

class CriarItem(forms.ModelForm):


    class Meta:
        model = Item
        fields = [
            "nome",
            "tipo",
            "imagem",
            "descricao",
            "quantidade_total"
        ]