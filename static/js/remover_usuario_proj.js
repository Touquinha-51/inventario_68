function atualizarContadoresProjetos() {
  document.querySelectorAll('.secao-projetos').forEach(secao => {
    const badge = secao.querySelector('.contador-badge');
    const total = secao.querySelectorAll('.card-projeto').length;
    if (badge) badge.textContent = total;
  });
}

document.addEventListener('click', function (e) {
  // 1. Botão Remover Projeto
  const btnProj = e.target.closest('.btn-admin-remover-proj');
  if (btnProj) {
    e.preventDefault();
    e.stopPropagation();

    const card = btnProj.closest('.card-projeto');
    if (!card) return;

    const titulo = card.querySelector('h4')?.textContent.trim() || 'este projeto';
    if (confirm(`Deseja remover o projeto "${titulo}"?`)) {
      card.remove();
      atualizarContadoresProjetos();
    }
    return;
  }

  // 2. Botão Remover Usuário (exclui todos os projetos daquele autor na tela)
  const btnUser = e.target.closest('.btn-admin-banir-user');
  if (btnUser) {
    e.preventDefault();
    e.stopPropagation();

    const card = btnUser.closest('.card-projeto');
    if (!card) return;

    // Pega o nome do autor tanto pelo data-autor quanto pelo <strong> dentro de .autor
    const autorAlvo = (
      card.dataset.autor ||
      card.querySelector('.autor strong')?.textContent ||
      ''
    ).trim();

    if (!autorAlvo) {
      alert('Não foi possível identificar o autor deste projeto.');
      return;
    }

    if (confirm(`Deseja remover o usuário "${autorAlvo}" e excluir todos os projetos dele?`)) {
      document.querySelectorAll('.card-projeto').forEach(item => {
        const autorItem = (
          item.dataset.autor ||
          item.querySelector('.autor strong')?.textContent ||
          ''
        ).trim();

        if (autorItem.toLowerCase() === autorAlvo.toLowerCase()) {
          item.remove();
        }
      });

      atualizarContadoresProjetos();
    }
  }
});