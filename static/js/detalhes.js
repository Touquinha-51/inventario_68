document.addEventListener('DOMContentLoaded', () => {
  const formBusca = document.getElementById('form-busca');
  const campoBusca = document.getElementById('campo-busca');
  const tituloDetalhe = document.getElementById('titulo_detalhe');
  const textoDetalhe = document.getElementById('texto-detalhe');
  const cards = Array.from(document.querySelectorAll('.card-componente'));

  if (!formBusca || !campoBusca || cards.length === 0) {
    console.warn('Elementos de busca ou cards não encontrados no DOM.');
    return;
  }

  function limparDestaques() {
    cards.forEach(card => card.classList.remove('destaque'));
  }

  function selecionarComponente(card) {
    limparDestaques();
    card.classList.add('destaque');
    tituloDetalhe.textContent = card.dataset.nome || card.querySelector('h3')?.textContent || 'Componente';
    textoDetalhe.textContent = card.dataset.descricao || '';
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  formBusca.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const termo = campoBusca.value.trim().toLowerCase();

    if (!termo) {
      limparDestaques();
      tituloDetalhe.textContent = 'Sobre esse componente';
      textoDetalhe.textContent = '';
      return;
    }

    const encontrados = cards.filter(card => {
      const nome = (card.dataset.nome || '').toLowerCase();
      const descricao = (card.dataset.descricao || '').toLowerCase();
      const textoCard = (card.textContent || '').toLowerCase();
      return nome.includes(termo) || descricao.includes(termo) || textoCard.includes(termo);
    });

    if (encontrados.length > 0) {
      limparDestaques();
      encontrados.forEach(card => card.classList.add('destaque'));

      const principal = encontrados[0];
      tituloDetalhe.textContent = principal.dataset.nome || 'Componente encontrado';
      textoDetalhe.textContent =
        encontrados.length > 1
          ? `${encontrados.length} componentes encontrados. Mostrando: ${principal.dataset.descricao || ''}`
          : (principal.dataset.descricao || '');

      principal.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      limparDestaques();
      tituloDetalhe.textContent = 'Componente não encontrado';
      textoDetalhe.textContent = `Nenhum item corresponde a "${campoBusca.value}".`;
    }
  });

  cards.forEach(card => {
    card.addEventListener('click', () => selecionarComponente(card));
  });
});