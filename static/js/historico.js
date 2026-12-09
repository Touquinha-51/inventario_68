const formBusca = document.getElementById('form-busca');
  const campoBusca = document.getElementById('campo-busca');
  const listaSugestoes = document.getElementById('lista-sugestoes');
  const tituloDetalhe = document.getElementById('titulo-detalhe');
  const textoDetalhe = document.getElementById('texto-detalhe');
  const cards = Array.from(document.querySelectorAll('.card-componente'));

  const CHAVE_HISTORICO = 'inv68_historico_busca';
  const MAX_HISTORICO = 5;

  // --- FUNÇÕES DE HISTÓRICO ---
  function obterHistorico() {
    return JSON.parse(localStorage.getItem(CHAVE_HISTORICO)) || [];
  }

  function salvarNoHistorico(termo) {
    const limpo = termo.trim();
    if (!limpo) return;

    let historico = obterHistorico();
    // Remove duplicados (ignorando maiúsculas/minúsculas) e coloca o mais recente no topo
    historico = historico.filter(item => item.toLowerCase() !== limpo.toLowerCase());
    historico.unshift(limpo);
    historico = historico.slice(0, MAX_HISTORICO);

    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
  }

  function limparHistorico() {
    localStorage.removeItem(CHAVE_HISTORICO);
    listaSugestoes.classList.add('oculto');
  }

  // --- SELEÇÃO E DESTAQUE DO COMPONENTE ---
  function selecionarComponente(card, registrarHistorico = true) {
    cards.forEach(c => c.classList.remove('destaque'));
    card.classList.add('destaque');

    tituloDetalhe.textContent = card.dataset.nome;
    textoDetalhe.textContent = card.dataset.descricao;
    campoBusca.value = card.dataset.nome;

    if (registrarHistorico) {
      salvarNoHistorico(card.dataset.nome);
    }

    listaSugestoes.classList.add('oculto');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // --- EXIBIÇÃO DE SUGESTÕES E HISTÓRICO ---
  function renderizarSugestoes(textoDigitado) {
    const termo = textoDigitado.trim().toLowerCase();
    listaSugestoes.innerHTML = '';

    // 1. Se o campo estiver vazio, mostra o histórico de buscas recentes
    if (!termo) {
      const historico = obterHistorico();
      if (historico.length === 0) {
        listaSugestoes.classList.add('oculto');
        return;
      }

      const cabecalho = document.createElement('li');
      cabecalho.className = 'sugestao-cabecalho';
      cabecalho.innerHTML = `
        <span>Pesquisas recentes</span>
        <button type="button" class="btn-limpar-hist">Limpar</button>
      `;
      cabecalho.querySelector('.btn-limpar-hist').addEventListener('click', (e) => {
        e.stopPropagation();
        limparHistorico();
      });
      listaSugestoes.appendChild(cabecalho);

      historico.forEach(item => {
        const li = document.createElement('li');
        li.className = 'sugestao-item';
        li.innerHTML = `<span>↪   ${item}</span><span class="sugestao-meta">Histórico</span>`;
        li.addEventListener('click', () => {
          campoBusca.value = item;
          buscarPorTermo(item);
        });
        listaSugestoes.appendChild(li);
      });

      listaSugestoes.classList.remove('oculto');
      return;
    }

    // 2. Se houver letras digitadas, filtra os cards correspondentes
    const correspondencias = cards.filter(card =>
      card.dataset.nome.toLowerCase().includes(termo)
    );

    if (correspondencias.length === 0) {
      listaSugestoes.classList.add('oculto');
      return;
    }

    const cabecalho = document.createElement('li');
    cabecalho.className = 'sugestao-cabecalho';
    cabecalho.innerHTML = `<span>Componentes no inventário</span>`;
    listaSugestoes.appendChild(cabecalho);

    correspondencias.forEach(card => {
      const li = document.createElement('li');
      li.className = 'sugestao-item';
      li.innerHTML = `
        <span>${card.dataset.nome}</span>
        <span class="sugestao-meta">${card.dataset.gaveta || ''}</span>
      `;
      li.addEventListener('click', () => selecionarComponente(card, true));
      listaSugestoes.appendChild(li);
    });

    listaSugestoes.classList.remove('oculto');
  }

  function buscarPorTermo(texto) {
    const termo = texto.trim().toLowerCase();
    if (!termo) return;

    const cardEncontrado = cards.find(card =>
      card.dataset.nome.toLowerCase().includes(termo)
    );

    if (cardEncontrado) {
      selecionarComponente(cardEncontrado, true);
    } else {
      salvarNoHistorico(texto);
      cards.forEach(c => c.classList.remove('destaque'));
      tituloDetalhe.textContent = 'Componente não encontrado';
      textoDetalhe.textContent = `Nenhum item corresponde a "${texto}".`;
      listaSugestoes.classList.add('oculto');
    }
  }

  // --- EVENTOS ---
  // Atualiza sugestões a cada letra digitada
  campoBusca.addEventListener('input', () => {
    renderizarSugestoes(campoBusca.value);
  });

  // Mostra histórico ao clicar no campo vazio
  campoBusca.addEventListener('focus', () => {
    renderizarSugestoes(campoBusca.value);
  });

  // Envio pelo botão "Ir" ou Enter
  formBusca.addEventListener('submit', (e) => {
    e.preventDefault();
    buscarPorTermo(campoBusca.value);
  });

  // Fecha a lista se clicar fora da barra de busca
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.busca-container')) {
      listaSugestoes.classList.add('oculto');
    }
  });

  // Clicar diretamente em um card também atualiza a descrição (sem poluir o histórico)
  cards.forEach(card => {
    card.addEventListener('click', () => selecionarComponente(card, false));
  });