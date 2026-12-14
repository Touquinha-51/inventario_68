from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.db import transaction
from .models import Projeto, ProjetoItem
from .forms import CriarProjeto, EditarProjeto
from apps.itens.models import Item

def projetos(request):
    projetos = Projeto.objects.all() # mesmo o usuario não estando logado, ele vai ter acesso aos projetos
    if request.user.is_authenticated:
        meus_projetos = request.user.projeto_set.all()
        return render(request, "projetos.html", {"projetos": projetos, "meus_projetos": meus_projetos}) # quando logado, a view consegue identificar os projetos do usuário e exibí-los
    else:
        return render(request, "projetos.html", {"projetos": projetos}) # quando não logado, a view exibe todos os projetos
    return render(request, "projetos.html")

@login_required
def criar_projeto(request):
    if request.method == "POST":
        form = CriarProjeto(request.POST, request.FILES)
        if form.is_valid():

            item_ids = request.POST.getlist("id_item")
            quantidades = request.POST.getlist("quantidade")

            if len(item_ids) != len(quantidades):
                messages.error(request, "Dados dos itens inválidos.")
                return redirect("criar_projeto")

            itens_selecionados = []

            for id_item, quantidade in zip(item_ids, quantidades):

                item = get_object_or_404(Item, id=id_item)
                try:
                    quantidade = int(quantidade)
                except ValueError:
                    messages.error(request, "Quantidade inválida.")
                    return redirect("criar_projeto")

                if quantidade <= 0:
                    messages.error(request, "Quantidade inválida")
                    return redirect("criar_projeto")

                if item.quantidade_disponivel < quantidade:
                    messages.error(request, f"quantidade de {item.nome} maior do que a disponível")
                    return redirect("criar_projeto")

                if any(item_selecionado.id == item.id for item_selecionado, _ in itens_selecionados):
                    messages.error(request, "Itens repetidos")
                    return redirect("criar_projeto")

                itens_selecionados.append((item, quantidade))

            with transaction.atomic():

                projeto = form.save(commit=False)
                projeto.usuario = request.user
                projeto.save()

                for item, quantidade in itens_selecionados:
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
            form = EditarProjeto(request.POST, request.FILES, instance=projeto)
            if form.is_valid():
                projeto = form.save(commit=False)

                item_ids = request.POST.getlist("id_item")
                quantidades = request.POST.getlist("quantidade")

                if len(item_ids) != len(quantidades):
                    messages.error(request, "Dados dos itens inválidos.")
                    return redirect("editar_projeto", id_projeto=projeto.id)

                itens_selecionados = []

                for id_item, quantidade in zip(item_ids, quantidades):

                    item = get_object_or_404(Item, id=id_item)
                    try:
                        quantidade = int(quantidade)
                    except ValueError:
                        messages.error(request, "Quantidade inválida.")
                        return redirect("editar_projeto", id_projeto=projeto.id)

                    if quantidade <= 0:
                        messages.error(request, "Quantidade inválida")
                        return redirect("editar_projeto", id_projeto=projeto.id)

                    quantidade_atual = ProjetoItem.objects.filter(projeto=projeto,item=item).values_list("quantidade", flat=True).first() or 0

                    if item.quantidade_disponivel < quantidade - quantidade_atual:
                        messages.error(request, f"quantidade de {item.nome} maior do que a disponível")
                        return redirect("editar_projeto", id_projeto=projeto.id)

                    if any(item_selecionado.id == item.id for item_selecionado, _ in itens_selecionados):
                        messages.error(request, "Itens repetidos")
                        return redirect("editar_projeto", id_projeto=projeto.id)

                    itens_selecionados.append((item, quantidade))

                print("Imagem antes de salvar:", projeto.imagem)
                print("Arquivo recebido:", request.FILES.get("imagem"))

                with transaction.atomic():

                    projeto.save()

                    print("Imagem depois de salvar:", projeto.imagem)
                    print("URL da imagem:", projeto.imagem.url if projeto.imagem else "Sem imagem")

                    ProjetoItem.objects.filter(projeto=projeto).delete()

                    for item, quantidade in itens_selecionados:
                        ProjetoItem.objects.create(
                            projeto=projeto,
                            item=item,
                            quantidade=quantidade
                        )

                messages.success(request, "Projeto atualizado com sucesso")

            else:
                messages.error(request, "Falha ao atualizar projeto")

            return redirect("editar_projeto", id_projeto=projeto.id)

        else:
            form = EditarProjeto(instance=projeto)
            itens_projeto = ProjetoItem.objects.filter(projeto=projeto).select_related("item")
            return render(request, "criar_projeto.html", {"form": form, "editar": True, "projeto": projeto, "itens_projeto": itens_projeto})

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
