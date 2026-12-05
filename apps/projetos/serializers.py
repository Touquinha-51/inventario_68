from rest_framework import serializers
from .models import Projeto


class ProjetoSerializer(serializers.ModelSerializer):


    class Meta:

        model = Projeto

        fields = [
            "id",
            "nome",
            "imagem",
            "descricao",
            "ativo",
            "criado_em"
        ]

        read_only_fields = ["id", "ativo", "criado_em"]