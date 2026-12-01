from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.db import transaction
from .models import Projeto, ProjetoItem
from .forms import CriarProjeto
from apps.itens.models import Item



@login_required
def criar_projeto(request):
    if request.method == "POST":
        form = CriarProjeto(request.POST, request.FILES)
        if form.is_valid():

            item_ids = request.POST.getlist("item_id")
            quantidades = request.POST.getlist("quantidade")
            itens_selecionados = []

            for id_item, quantidade in zip(item_ids, quantidades):

                item = get_object_or_404(Item, id=id_item)
                quantidade = int(quantidade)

                if quantidade <= 0:
                    messages.error(request, "Quantidade inválida")
                    return redirect("criar_projeto")
                
                itens_selecionados.append((item, quantidade))

            with transaction.atomic():

                projeto = form.save(commit=False)
                projeto.usuario = request.user
                projeto.save()

                for item, quantidade in itens_selecionados:

                    if item.quantidade_disponivel < quantidade:
                        messages.error(request, f"quantidade de {item.nome} maior do que a disponível")
                        return redirect("criar_projeto")

                    else:
                        ProjetoItem.objects.create(
                            projeto=projeto,
                            item=item,
                            quantidade=quantidade
                        )

            messages.success(request, "Projeto criado com sucesso")

        else:
            messages.error(request, "Falha ao criar projeto")

        return redirect("criar_projeto")

    else:
        form = CriarProjeto()
    return render(request, "criar_projeto.html", {"form": form, "editar": False})
    

@login_required
def editar_projeto(request, id_projeto):
    projeto = get_object_or_404(Projeto, id=id_projeto)
    if projeto.usuario == request.user or request.user.is_staff:
        if request.method =="POST":
            form = CriarProjeto(request.POST, request.FILES, instance=projeto)
            if form.is_valid():
                item_ids = request.POST.getlist("item_id")
                quantidades = request.POST.getlist("quantidade")
                itens_selecionados = []

                for id_item, quantidade in zip(item_ids, quantidades):

                    item = get_object_or_404(Item, id=id_item)
                    quantidade = int(quantidade)

                    if quantidade <= 0:
                        messages.error(request, "Quantidade inválida")
                        return redirect("criar_projeto")
                
                    itens_selecionados.append((item, quantidade))

                with transaction.atomic():

                    form.save()

                    for item, quantidade in itens_selecionados:

                        if item.quantidade_disponivel < quantidade:
                            messages.error(request, f"quantidade de {item.nome} maior do que a disponível")
                            return redirect("criar_projeto")

                        else:
                            ProjetoItem.objects.create(
                                projeto=projeto,
                                item=item,
                                quantidade=quantidade
                            )

                messages.success(request, "Projeto criado com sucesso")

            else:
                messages.error(request, "Falha ao criar projeto")

            return redirect("criar_projeto")

        else:
            form = CriarProjeto(instance=projeto)
            return render(request, "criar_projeto.html", {"form": form, "editar": True})
    else:
        messages.error(request, "Você não possuí permissão para executar esta ação")
        return redirect("home")

@login_required
def excluir_projeto(request, id_projeto):
    if request.method == "POST":
        projeto = get_object_or_404(Projeto, id=id_projeto)
        if request.user.is_staff or projeto.usuario == request.user:
            projeto.delete()
            messages.success(request, "Projeto excluído com sucesso")
        else:
            messages.error(request, "Você não possui permissão para executar esta ação")

    return redirect("home")
