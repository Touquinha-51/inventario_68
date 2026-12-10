const modalComp = document.getElementById('modal-novo-comp');
  const btnAbrirModal = document.getElementById('btn-abrir-modal-comp');
  const btnFecharModal = document.getElementById('btn-fechar-modal-comp');
  const formNovoComp = document.getElementById('form-novo-componente');
  const gradeCards = document.querySelector('.grade-cards');

  // Abrir e fechar modal
  btnAbrirModal?.addEventListener('click', () => modalComp.classList.remove('oculto'));
  btnFecharModal?.addEventListener('click', () => modalComp.classList.add('oculto'));
  modalComp?.addEventListener('click', (e) => {
    if (e.target === modalComp) modalComp.classList.add('oculto');
  });

  // Remover componente (delegação de evento: funciona para cards antigos e novos)
  gradeCards.addEventListener('click', (e) => {
    const btnRemover = e.target.closest('.btn-remover-card');
    if (btnRemover) {
      e.stopPropagation(); // Evita abrir a descrição do card ao clicar na lixeira
      const card = btnRemover.closest('.card-componente');
      const nome = card.dataset.nome;
      if (confirm(`Deseja remover "${nome}" do inventário?`)) {
        card.remove();
      }
    }
  });

  // Criar novo card de componente
  formNovoComp.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = document.getElementById('novo-comp-nome').value.trim();
    const categoria = document.getElementById('novo-comp-categoria').value;
    const gaveta = document.getElementById('novo-comp-gaveta').value.trim();
    const disp = parseInt(document.getElementById('novo-comp-disp').value, 10);
    const total = parseInt(document.getElementById('novo-comp-total').value, 10);
    const desc = document.getElementById('novo-comp-desc').value.trim();

    const statusClasse = disp === 0 ? 'esgotado' : (disp <= 2 ? 'baixo' : 'disponivel');
    const statusTexto = disp === 0 ? 'Esgotado' : (disp <= 2 ? 'Estoque baixo' : 'Disponível');

    const novoCard = document.createElement('article');
    novoCard.className = 'card-componente';
    novoCard.dataset.nome = nome;
    novoCard.dataset.gaveta = gaveta;
    novoCard.dataset.descricao = desc;

    novoCard.innerHTML = `
      <div class="card-topo">
        <span class="categoria">${categoria}</span>
        <span class="gaveta">${gaveta}</span>
      </div>
      <h3>${nome}</h3>
      <p class="codigo"></p>
      <div class="card-rodape">
        <div class="estoque-controle">
          <span class="quantidade">
            <span class="qtd-disponivel">${disp}</span>/<span class="qtd-total">${total}</span>
            <small>un.</small>
          </span>
          <button type="button" class="btn-editar-card apenas-admin" title="Editar gaveta e quantidades">✎</button>
          <button type="button" class="btn-remover-card apenas-admin" title="Remover componente">🗑️</button>
        </div>
        <span class="status ${statusClasse}">${statusTexto}</span>
      </div>
    `;

    // Ao clicar no novo card, também atualiza a barra lateral de detalhes
    novoCard.addEventListener('click', () => {
      document.querySelectorAll('.card-componente').forEach(c => c.classList.remove('destaque'));
      novoCard.classList.add('destaque');
      document.getElementById('titulo-detalhe').textContent = nome;
      document.getElementById('texto-detalhe').textContent = desc;
    });

    gradeCards.prepend(novoCard);
    formNovoComp.reset();
    modalComp.classList.add('oculto');
  });