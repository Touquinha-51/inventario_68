document.querySelectorAll('.card-componente').forEach(card => {
    const btnEditar = card.querySelector('.btn-editar-card');
    const spanGaveta = card.querySelector('.gaveta');
    const spanQtd = card.querySelector('.quantidade');
    const spanStatus = card.querySelector('.status');
    let editando = false;

    // 1. Carrega dados salvos anteriormente no navegador (se existirem)
    const dadosSalvos = localStorage.getItem(`inv68_${card.id}`);
    if (dadosSalvos) {
      const dados = JSON.parse(dadosSalvos);
      card.dataset.gaveta = dados.gaveta;
      card.dataset.disponivel = dados.disponivel;
      card.dataset.total = dados.total;

      spanGaveta.textContent = dados.gaveta;
      spanQtd.innerHTML = `<span class="qtd-disponivel">${dados.disponivel}</span>/<span class="qtd-total">${dados.total}</span> <small>un.</small>`;
      atualizarStatus(spanStatus, dados.disponivel, dados.total);
    }

    if (!btnEditar) return;

    // 2. Alterna entre visualizar e editar gaveta + quantidades
    btnEditar.addEventListener('click', (e) => {
      e.stopPropagation(); // Impede de disparar o clique do card

      if (!editando) {
        const gavetaAtual = card.dataset.gaveta;
        const dispAtual = card.dataset.disponivel;
        const totalAtual = card.dataset.total;

        // Transforma gaveta e quantidades em inputs
        spanGaveta.innerHTML = `<input type="text" class="input-gaveta" value="${gavetaAtual}">`;
        spanQtd.innerHTML = `
          <input type="number" class="input-qtd input-disp" min="0" value="${dispAtual}"> /
          <input type="number" class="input-qtd input-total" min="0" value="${totalAtual}">
        `;

        // Evita que clicar dentro dos inputs selecione o card
        card.querySelectorAll('input').forEach(inp => {
          inp.addEventListener('click', ev => ev.stopPropagation());
        });

        btnEditar.textContent = '✓';
        btnEditar.title = 'Salvar alterações';
        editando = true;
      } else {
        const novaGaveta = card.querySelector('.input-gaveta').value.trim() || 'Sem gaveta';
        const novoTotal = Math.max(0, parseInt(card.querySelector('.input-total').value) || 0);
        const novoDisp = Math.min(novoTotal, Math.max(0, parseInt(card.querySelector('.input-disp').value) || 0));

        // Atualiza os atributos e o visual do card
        card.dataset.gaveta = novaGaveta;
        card.dataset.disponivel = novoDisp;
        card.dataset.total = novoTotal;

        spanGaveta.textContent = novaGaveta;
        spanQtd.innerHTML = `<span class="qtd-disponivel">${novoDisp}</span>/<span class="qtd-total">${novoTotal}</span> <small>un.</small>`;

        atualizarStatus(spanStatus, novoDisp, novoTotal);

        // Salva no navegador para não perder ao dar F5
        localStorage.setItem(`inv68_${card.id}`, JSON.stringify({
          gaveta: novaGaveta,
          disponivel: novoDisp,
          total: novoTotal
        }));

        btnEditar.textContent = '✎';
        btnEditar.title = 'Editar gaveta e quantidades';
        editando = false;
      }
    });
  });

  function atualizarStatus(elementoStatus, disponivel, total) {
    elementoStatus.classList.remove('disponivel', 'baixo', 'esgotado');

    if (disponivel === 0) {
      elementoStatus.textContent = 'Esgotado';
      elementoStatus.classList.add('esgotado');
    } else if (disponivel <= total * 0.25) {
      elementoStatus.textContent = 'Baixo estoque';
      elementoStatus.classList.add('baixo');
    } else {
      elementoStatus.textContent = 'Disponível';
      elementoStatus.classList.add('disponivel');
    }
  }