from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.http import JsonResponse
from django.db.models import Q, Sum
from django.db import models
from django.db.models.functions import Coalesce
from .models import Item
from .forms import CriarItem
from apps.usuarios.decorators import admin_required

def inventario(request):
    itens = Item.objects.all()
    return render(request, "inventario.html", {"itens": itens})

def buscar_item(request):
    termo = request.GET.get("q", "").strip()

    if not termo:
        return JsonResponse({"resultados": []})

    itens = Item.objects.annotate(
        quantidade_em_uso=Coalesce(
            Sum("projetoitem__quantidade"),
            0
        )
    ).annotate(
        disponivel=models.F("quantidade_total") - models.F("quantidade_em_uso")
    ).filter(
        Q(nome__icontains=termo) |
        Q(tipo__icontains=termo),
        disponivel__gt=0
    )

    resultados = [
        {
            "id": item.id,
            "nome": item.nome,
            "tipo": item.tipo,
            "quantidade_disponivel": item.disponivel
        }
        for item in itens
    ]

    return JsonResponse({"resultados": resultados})

@admin_required
def criar_item(request):
    if request.method == "POST":
        form = CriarItem(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, "Item adicionado com sucesso")
            return redirect("inventario")

        messages.error(request, "Falha ao adicionar item")

    else:
        form = CriarItem()
    return render(request, "inventario.html", {"form": form})
    

@admin_required
def editar_item(request, id_item):
    item = get_object_or_404(Item, id=id_item)
    if request.method =="POST":
        form = CriarItem(request.POST, request.FILES, instance=item)
        if form.is_valid():
            form.save()
            messages.success(request, "Item atualizado com sucesso")
            return redirect("inventario")

        messages.error(request, "Falha ao atualizar Item")

    else:
        form = CriarItem(instance=item)
    return render(request, "inventario.html", {"form": form, "item": item})

@admin_required
def excluir_item(request, id_item):
    if request.method == "POST":
        item = get_object_or_404(Item, id=id_item)
        item.delete()
        messages.success(request, "Item excluído com sucesso")

    return redirect("inventario")
