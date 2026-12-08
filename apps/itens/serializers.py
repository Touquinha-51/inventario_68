from rest_framework import serializers
from .models import Item


class ItemSerializer(serializers.ModelSerializer):


    class Meta:

        model = Item

        fields = [
            "id",
            "nome",
            "tipo",
            "imagem",
            "descricao",
            "quantidade_total"
        ]

        read_only_fields = ["id"]