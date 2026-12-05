from rest_framework.viewsets import ModelViewSet
from .models import Projeto
from .serializers import ProjetoSerializer
from rest_framework.permissions import IsAuthenticated


class ProjetoViewSet(ModelViewSet):
    queryset = Projeto.objects.all().order_by("criado_em")
    serializer_class = ProjetoSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        print("Usuário:", self.request.user)
        print("Autenticado:", self.request.user.is_authenticated)
        print("PK:", self.request.user.pk)

        serializer.save(usuario=self.request.user)