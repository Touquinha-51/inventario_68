from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from .models import Item
from .forms import CriarItem
from apps.usuarios.decorators import admin_required

def inventario(request):
    itens = Item.objects.all()
    return render(request, "inventario.html", {"itens": itens})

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
    return render(request, "criar_item.html", {"form": form, "editar": False})
    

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
    return render(request, "criar_item.html", {"form": form, "editar": True})

@admin_required
def excluir_item(request, id_item):
    if request.method == "POST":
        item = get_object_or_404(Item, id=id_item)
        item.delete()
        messages.success(request, "Item excluído com sucesso")

    return redirect("inventario")
