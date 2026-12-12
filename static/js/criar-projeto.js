/* criar-projeto.js
 *
 * Estrutura do arquivo:
 *   A) DADOS DE EXEMPLO     -> USUARIOS e CATALOGO (viram consultas ao Django depois)
 *   B) FUNÇÕES AUXILIARES   -> normalizar, destacar, iniciais, avatar
 *   C) AUTOCOMPLETE         -> componente genérico de "campo + lista de sugestões"
 *   D) SEÇÕES DA TELA       -> imagens, colaboradores, componentes, envio
 *
 * Textos de usuário/servidor são sempre inseridos com textContent
 * (nunca innerHTML), para evitar injeção de HTML (XSS).
 */

(function () {
  "use strict";

  const form = document.getElementById("form-projeto");
  const MAX_IMAGENS = 5;
  const MAX_MB = 5;
  const TIPOS = ["image/jpeg", "image/png", "image/webp"];

  /* ====================================================================
   * A) DADOS DE EXEMPLO
   * Na versão real, estes arrays NÃO existem no JS: os dados vêm do
   * banco, via fetch() para uma view do Django (veja buscarUsuarios e
   * buscarComponentes mais abaixo, onde está indicado o que trocar).
   * ==================================================================== */
  /* const USUARIOS = [
    { id: 11, nome: "Ana Beatriz Lima",       email: "ana.lima@exemplo.com" },
    { id: 12, nome: "Bruno Henrique Costa",   email: "bruno.costa@exemplo.com" },
    { id: 13, nome: "Camila Ferreira Rocha",  email: "camila.rocha@exemplo.com" },
    { id: 14, nome: "Carlos Eduardo Souza",   email: "carlos.souza@exemplo.com" },
    { id: 15, nome: "Daniel Araújo Pereira",  email: "daniel.pereira@exemplo.com" },
    { id: 16, nome: "Eduarda Martins Nunes",  email: "eduarda.nunes@exemplo.com" },
    { id: 17, nome: "Felipe Gomes Barbosa",   email: "felipe.barbosa@exemplo.com" },
    { id: 18, nome: "Gabriela Dantas Melo",   email: "gabriela.melo@exemplo.com" },
    { id: 19, nome: "João Pedro Alves",       email: "joao.alves@exemplo.com" },
    { id: 20, nome: "Lucas Mendes Cardoso",   email: "lucas.cardoso@exemplo.com" },
    { id: 21, nome: "Lucas Teixeira Moura",   email: "lucas.moura@exemplo.com" },
    { id: 22, nome: "Maria Clara Santos",     email: "maria.santos@exemplo.com" },
    { id: 23, nome: "Rafael Nogueira Lopes",  email: "rafael.lopes@exemplo.com" },
    { id: 24, nome: "Tainá Oliveira Reis",    email: "taina.reis@exemplo.com" },
  ]; */

  const CATALOGO = [
    { id: 1,  nome: "Resistor 220 Ω",              tipo: "Resistor" },
    { id: 2,  nome: "Resistor 1 kΩ",               tipo: "Resistor" },
    { id: 3,  nome: "Resistor 10 kΩ",              tipo: "Resistor" },
    { id: 4,  nome: "Potenciômetro 10 kΩ",         tipo: "Resistor" },
    { id: 5,  nome: "Capacitor eletrolítico 100 µF", tipo: "Capacitor" },
    { id: 6,  nome: "Transistor BC547",            tipo: "Semicondutor" },
    { id: 7,  nome: "LED vermelho 5 mm",           tipo: "LED" },
    { id: 8,  nome: "LED verde 5 mm",              tipo: "LED" },
    { id: 9,  nome: "LED RGB",                     tipo: "LED" },
    { id: 10, nome: "Arduino Uno R3",              tipo: "Microcontrolador" },
    { id: 11, nome: "Arduino Nano",                tipo: "Microcontrolador" },
    { id: 12, nome: "ESP32 DevKit",                tipo: "Microcontrolador" },
    { id: 13, nome: "Protoboard 830 pontos",       tipo: "Montagem" },
    { id: 14, nome: "Jumpers macho-macho",         tipo: "Montagem" },
    { id: 15, nome: "Botão push button",           tipo: "Entrada" },
    { id: 16, nome: "Sensor de temperatura DHT11", tipo: "Sensor" },
    { id: 17, nome: "Sensor ultrassônico HC-SR04", tipo: "Sensor" },
    { id: 18, nome: "Display LCD 16x2",            tipo: "Display" },
    { id: 19, nome: "Display OLED SSD1306",        tipo: "Display" },
    { id: 20, nome: "Servo motor SG90",            tipo: "Atuador" },
    { id: 21, nome: "Módulo relé 5 V",             tipo: "Atuador" },
    { id: 22, nome: "Buzzer ativo",                tipo: "Atuador" },
    { id: 23, nome: "Módulo Bluetooth HC-05",      tipo: "Comunicação" },
  ];

  /* ====================================================================
   * B) FUNÇÕES AUXILIARES
   * ==================================================================== */

  // "João" -> "joao": a busca ignora maiúsculas e acentos.
  function normalizar(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  // Devolve o texto com o trecho digitado dentro de <mark> (para realçar).
  function destacar(texto, termo) {
    const fragmento = document.createDocumentFragment();
    const busca = normalizar(termo);
    const posicao = busca ? normalizar(texto).indexOf(busca) : -1;
    if (posicao < 0) {
      fragmento.append(texto);
      return fragmento;
    }
    const marca = document.createElement("mark");
    marca.textContent = texto.slice(posicao, posicao + busca.length);
    fragmento.append(
      texto.slice(0, posicao),
      marca,
      texto.slice(posicao + busca.length)
    );
    return fragmento;
  }

  /* function iniciais(nome) {
    const partes = nome.trim().split(/\s+/);
    const letras =
      partes.length > 1
        ? partes[0][0] + partes[partes.length - 1][0]
        : nome.trim().slice(0, 2);
    return letras.toUpperCase();
  } */

  // Bolinha do usuário: foto (se existir) ou iniciais com cor fixa por id.
  /* const CORES_AVATAR = ["#2552c9", "#0d9488", "#b45309", "#7c3aed", "#be123c", "#0369a1"]; */ 

/* function criarAvatar(usuario) {
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    if (usuario.foto) {
      const img = document.createElement("img");
      img.src = usuario.foto;
      img.alt = "";
      avatar.appendChild(img);
    } else {
      avatar.textContent = iniciais(usuario.nome);
      avatar.style.background = CORES_AVATAR[usuario.id % CORES_AVATAR.length];
    }
    return avatar;
  } */ 

  /* ====================================================================
   * C) AUTOCOMPLETE (componente genérico, usado em 2 lugares)
   *
   * Recebe:
   *   input      -> o <input> (dentro de uma <div class="ac">)
   *   buscar     -> async (termo) => lista de itens. É a ÚNICA parte que
   *                 muda quando os dados passarem a vir do Django.
   *   renderItem -> (item, termo) => elemento que desenha uma linha
   *   aoEscolher -> (item) => o que fazer quando o usuário escolhe
   *
   * Comportamento:
   *   - ao focar/clicar com o campo vazio: mostra a lista completa
   *   - ao digitar: filtra (com um pequeno atraso para não buscar a
   *     cada tecla — "debounce")
   *   - ↑ ↓ navegam, Enter escolhe, Esc fecha
   *   - respostas antigas que chegam atrasadas são descartadas
   * ==================================================================== */
  let contadorListas = 0;

  function criarAutocomplete({ input, buscar, renderItem, aoEscolher, atraso = 120 }) {
    const caixa = input.closest(".ac");
    const lista = document.createElement("ul");
    lista.className = "ac__lista";
    lista.id = `ac-lista-${++contadorListas}`;
    lista.hidden = true;
    lista.setAttribute("role", "listbox");
    caixa.appendChild(lista);

    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", lista.id);
    input.setAttribute("aria-expanded", "false");

    let itens = [];
    let ativo = -1;
    let temporizador = null;
    let numeroPedido = 0;

    function abrir() {
      lista.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    function fechar() {
      lista.hidden = true;
      ativo = -1;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }

    function marcar(indice, rolar) {
      ativo = indice;
      lista.querySelectorAll(".ac__item").forEach((li, i) => {
        const selecionado = i === indice;
        li.classList.toggle("ac__item--ativo", selecionado);
        li.setAttribute("aria-selected", selecionado ? "true" : "false");
        if (selecionado) {
          input.setAttribute("aria-activedescendant", li.id);
          if (rolar) li.scrollIntoView({ block: "nearest" });
        }
      });
    }

    function mostrarMensagem(texto) {
      lista.replaceChildren();
      const li = document.createElement("li");
      li.className = "ac__vazio";
      li.textContent = texto;
      lista.appendChild(li);
      abrir();
    }

    function desenhar(termo) {
      if (itens.length === 0) {
        mostrarMensagem("Nenhum resultado encontrado.");
        return;
      }
      lista.replaceChildren();
      itens.forEach((item, i) => {
        const li = document.createElement("li");
        li.className = "ac__item";
        li.id = `${lista.id}-${i}`;
        li.setAttribute("role", "option");
        li.appendChild(renderItem(item, termo));
        // mousedown + preventDefault: o campo não perde o foco ao clicar
        li.addEventListener("mousedown", (e) => e.preventDefault());
        li.addEventListener("click", () => escolher(i));
        li.addEventListener("mousemove", () => {
          if (ativo !== i) marcar(i, false);
        });
        lista.appendChild(li);
      });
      abrir();
      marcar(termo ? 0 : -1, false); // com texto digitado, o 1º já vem marcado
    }

    async function pesquisar() {
      const termo = input.value.trim();
      const meuPedido = ++numeroPedido;
      try {
        const resultado = await buscar(termo);
        if (meuPedido !== numeroPedido) return; // chegou atrasado: descarta
        itens = resultado;
        desenhar(termo);
      } catch (erro) {
        if (meuPedido === numeroPedido) mostrarMensagem("Não foi possível buscar agora.");
      }
    }

    function escolher(indice) {
      const item = itens[indice];
      if (!item) return;
      fechar();
      aoEscolher(item);
    }

    input.addEventListener("focus", pesquisar);
    input.addEventListener("click", () => {
      if (lista.hidden) pesquisar();
    });
    input.addEventListener("input", () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(pesquisar, atraso);
    });

    input.addEventListener("keydown", (evento) => {
      const aberta = !lista.hidden && itens.length > 0;
      switch (evento.key) {
        case "ArrowDown":
          evento.preventDefault();
          if (lista.hidden) pesquisar();
          else if (aberta) marcar(Math.min(ativo + 1, itens.length - 1), true);
          break;
        case "ArrowUp":
          evento.preventDefault();
          if (aberta) marcar(Math.max(ativo - 1, 0), true);
          break;
        case "Enter":
          if (aberta && ativo >= 0) {
            evento.preventDefault();
            evento.stopPropagation(); // não deixa criar nova linha / enviar
            escolher(ativo);
          }
          break;
        case "Escape":
          if (!lista.hidden) {
            evento.stopPropagation();
            fechar();
          }
          break;
        case "Tab":
          fechar();
          break;
      }
    });

    // Clicou fora do campo e da lista: fecha
    document.addEventListener("click", (evento) => {
      if (!caixa.contains(evento.target)) fechar();
    });

    return { fechar };
  }

  /* ====================================================================
   * D1) IMAGENS
   * Cada espaço (slot) tem o seu próprio <input type="file">. Ao escolher
   * um arquivo mostramos a prévia; o botão × limpa só aquele espaço.
   * ==================================================================== */
  function iniciarImagens() {
    const slots = document.querySelectorAll("#imagens .slot");
    const contador = document.getElementById("contador-imagens");
    const aviso = document.getElementById("aviso-imagens");

    function atualizarContador() {
      contador.textContent = document.querySelectorAll("#imagens .slot--cheio").length;
    }

    slots.forEach((slot) => {
      const input = slot.querySelector("input");
      const preview = slot.querySelector(".slot-preview");
      const remover = slot.querySelector(".slot-remover");
      let urlAtual = null;

      function limpar() {
        if (urlAtual) URL.revokeObjectURL(urlAtual); // libera memória
        urlAtual = null;
        input.value = "";
        preview.hidden = true;
        preview.removeAttribute("src");
        remover.hidden = true;
        slot.classList.remove("slot--cheio");
        atualizarContador();
      }

      input.addEventListener("change", () => {
        aviso.textContent = "";
        const arquivo = input.files[0];
        if (!arquivo) return limpar();

        if (!TIPOS.includes(arquivo.type)) {
          aviso.textContent = `“${arquivo.name}”: use JPG, PNG ou WebP.`;
          return limpar();
        }
        if (arquivo.size > MAX_MB * 1024 * 1024) {
          aviso.textContent = `“${arquivo.name}” passa de ${MAX_MB} MB.`;
          return limpar();
        }

        if (urlAtual) URL.revokeObjectURL(urlAtual);
        urlAtual = URL.createObjectURL(arquivo);
        preview.src = urlAtual;
        preview.alt = `Prévia: ${arquivo.name}`;
        preview.hidden = false;
        remover.hidden = false;
        slot.classList.add("slot--cheio");
        atualizarContador();
      });

      remover.addEventListener("click", (evento) => {
        // O botão está dentro do <label>: sem isso, o clique abriria
        // a janela de escolha de arquivo.
        evento.preventDefault();
        evento.stopPropagation();
        aviso.textContent = "";
        limpar();
      });
    });

    atualizarContador();
  }

  /* ====================================================================
   * D2) COLABORADORES
   * Campo com sugestões: lista todos os usuários ao clicar; filtra por
   * nome OU e-mail ao digitar. Escolher um usuário cria um chip com um
   * <input hidden name="colaboradores" value="<id do usuário>">.
   * ==================================================================== */
  /* function iniciarColaboradores() {
    const campo = document.getElementById("colab-nome");
    const chips = document.getElementById("colaboradores");

    function jaSelecionado(id) {
      return Boolean(chips.querySelector(`.colaborador[data-id="${id}"]`));
    } */

    /* --- FONTE DE DADOS ---------------------------------------------
     * Versão de exemplo: filtra o array USUARIOS.
     * Versão Django: troque o corpo desta função por:
     *
     *   const resposta = await fetch(`/projetos/usuarios/buscar/?q=${encodeURIComponent(termo)}`);
     *   const dados = await resposta.json();
     *   return dados.resultados.filter((u) => !jaSelecionado(u.id));
     * ----------------------------------------------------------------- */
    /* async function buscarUsuarios(termo) {
      const busca = normalizar(termo);
      return USUARIOS.filter(
        (u) =>
          !jaSelecionado(u.id) &&
          (normalizar(u.nome).includes(busca) || normalizar(u.email).includes(busca))
      );
    }

    function renderUsuario(usuario, termo) {
      const linha = document.createElement("div");
      linha.className = "ac__linha";

      const texto = document.createElement("div");
      texto.className = "ac__texto";
      const titulo = document.createElement("span");
      titulo.className = "ac__titulo";
      titulo.append(destacar(usuario.nome, termo));
      const sub = document.createElement("span");
      sub.className = "ac__sub";
      sub.append(destacar(usuario.email, termo));
      texto.append(titulo, sub);

      linha.append(texto, criarAvatar(usuario));
      return linha;
    }

    function adicionar(usuario) {
      const item = document.createElement("li");
      item.className = "colaborador";
      item.dataset.id = usuario.id;

      const texto = document.createElement("span");
      texto.className = "colaborador-nome";
      texto.textContent = usuario.nome;

      const remover = document.createElement("button");
      remover.type = "button";
      remover.className = "colaborador-remover";
      remover.setAttribute("aria-label", `Remover ${usuario.nome}`);
      remover.textContent = "×";
      remover.addEventListener("click", () => item.remove());

      const oculto = document.createElement("input");
      oculto.type = "hidden";
      oculto.name = "colaboradores";
      oculto.value = usuario.id;

      item.append(criarAvatar(usuario), texto, remover, oculto);
      chips.appendChild(item);

      campo.value = "";
      campo.focus();
    }

    criarAutocomplete({
      input: campo,
      buscar: buscarUsuarios,
      renderItem: renderUsuario,
      aoEscolher: adicionar,
    });
  } */

  /* ====================================================================
   * D3) COMPONENTES
   * Cada linha é um clone do <template id="tpl-componente"> e ganha o seu
   * próprio autocomplete, ligado ao catálogo de componentes.
   *   - escolher um item do catálogo preenche o nome e guarda o id em
   *     <input hidden name="componente_id">
   *   - texto livre continua permitido: aparece a opção
   *     "Adicionar “...” como novo componente" e o id fica vazio
   * ==================================================================== */
  function iniciarComponentes() {
    const lista = document.getElementById("componentes");
    const molde = document.getElementById("tpl-componente");
    const botaoAdicionar = document.getElementById("add-componente");

    /* --- FONTE DE DADOS ---------------------------------------------
     * Versão Django: troque o corpo por um fetch para
     * `/projetos/componentes/buscar/?q=...` que devolva
     * { resultados: [{ id, nome, tipo }, ...] }. O trecho que acrescenta
     * a opção "novo" continua igual.
     * ----------------------------------------------------------------- */
    async function buscarComponentes(termo) {
      const busca = normalizar(termo);
      const achados = CATALOGO.filter(
        (c) => normalizar(c.nome).includes(busca) || normalizar(c.tipo).includes(busca)
      );
      const existeIgual = CATALOGO.some((c) => normalizar(c.nome) === busca);
      if (termo && !existeIgual) achados.push({ novo: true, nome: termo });
      return achados;
    }

    function renderComponente(componente, termo) {
      const linha = document.createElement("div");
      linha.className = "ac__linha";

      const texto = document.createElement("div");
      texto.className = "ac__texto";
      const titulo = document.createElement("span");
      titulo.className = "ac__titulo";
      const sub = document.createElement("span");
      sub.className = "ac__sub";

      if (componente.novo) {
        titulo.textContent = `Adicionar “${componente.nome}”`;
        sub.textContent = "Componente que ainda não está na lista";
        linha.classList.add("ac__linha--novo");
        texto.append(titulo, sub);
        linha.append(texto);
        return linha;
      }

      titulo.append(destacar(componente.nome, termo));
      sub.append(destacar(componente.tipo, termo));
      texto.append(titulo, sub);

      const etiqueta = document.createElement("span");
      etiqueta.className = "ac__etiqueta";
      etiqueta.textContent = componente.tipo;

      linha.append(texto, etiqueta);
      return linha;
    }

    function adicionarLinha() {
      const linha = molde.content.firstElementChild.cloneNode(true);
      lista.appendChild(linha);

      const campoNome = linha.querySelector('[name="componente_nome"]');
      const campoId = linha.querySelector('[name="componente_id"]');
      const campoQtd = linha.querySelector('[name="componente_qtd"]');

      // Se o usuário editar o texto depois de escolher, o id deixa de valer
      campoNome.addEventListener("input", () => {
        campoId.value = "";
      });

      criarAutocomplete({
        input: campoNome,
        buscar: buscarComponentes,
        renderItem: renderComponente,
        aoEscolher: (item) => {
          campoNome.value = item.nome;
          campoId.value = item.novo ? "" : item.id;
          campoQtd.focus();
          campoQtd.select();
        },
      });

      return linha;
    }

    botaoAdicionar.addEventListener("click", () => {
      adicionarLinha().querySelector('[name="componente_nome"]').focus();
    });

    lista.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-remover]");
      if (!botao) return;
      botao.closest(".componente").remove();
      if (lista.children.length === 0) adicionarLinha(); // sempre ao menos 1
    });

    // Enter na quantidade (ou em nome sem sugestão marcada) cria nova linha.
    // Quando uma sugestão está marcada, o autocomplete trata o Enter antes.
    lista.addEventListener("keydown", (evento) => {
      if (evento.key !== "Enter" || evento.target.tagName !== "INPUT") return;
      evento.preventDefault();
      adicionarLinha().querySelector('[name="componente_nome"]').focus();
    });

    adicionarLinha();
  }

  /* ====================================================================
   * D4) ENVIO
   * Valida nome e componentes. Se algo estiver errado, bloqueia o envio
   * e lista os erros no topo. Se estiver tudo certo, o formulário segue
   * para o "action" (aqui será a sua view do Django).
   * ==================================================================== */
  function iniciarEnvio() {
    const caixaErros = document.getElementById("erros");
    const nome = document.getElementById("nome");
    const botao = form.querySelector('button[type="submit"]');

    nome.addEventListener("input", () => nome.classList.remove("campo--erro"));

    form.addEventListener("submit", (evento) => {
      const erros = [];
      form.querySelectorAll(".campo--erro").forEach((c) => c.classList.remove("campo--erro"));

      if (nome.value.trim().length < 3) {
        erros.push("Dê um nome ao projeto (mínimo de 3 letras).");
        nome.classList.add("campo--erro");
      }

      let componentesValidos = 0;
      form.querySelectorAll(".componente").forEach((linha, i) => {
        const campoNome = linha.querySelector('[name="componente_nome"]');
        const campoQtd = linha.querySelector('[name="componente_qtd"]');
        const nomeComp = campoNome.value.trim();
        const qtd = Number(campoQtd.value);

        if (!nomeComp && qtd === 1) return; // linha vazia: ignorada
        if (!nomeComp) {
          erros.push(`Componente ${i + 1}: informe o nome.`);
          campoNome.classList.add("campo--erro");
          return;
        }
        if (!Number.isInteger(qtd) || qtd < 1 || qtd > 9999) {
          erros.push(`Componente ${i + 1}: quantidade deve ser de 1 a 9999.`);
          campoQtd.classList.add("campo--erro");
          return;
        }
        componentesValidos++;
      });

      if (componentesValidos === 0 && erros.length === 0) {
        erros.push("Adicione pelo menos um componente.");
      }

      if (erros.length > 0) {
        evento.preventDefault();
        caixaErros.replaceChildren();
        const ul = document.createElement("ul");
        erros.forEach((texto) => {
          const li = document.createElement("li");
          li.textContent = texto;
          ul.appendChild(li);
        });
        caixaErros.appendChild(ul);
        caixaErros.hidden = false;
        caixaErros.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      caixaErros.hidden = true;
      botao.disabled = true; // evita clique duplo
      botao.textContent = "Enviando…";
    });
  }

  iniciarImagens();
  /* iniciarColaboradores(); */
  iniciarComponentes();
  iniciarEnvio();
})();

function validarFaixa(input) {
  input.value = input.value.replace(/[^0-9]/g, "");

  if (input.value === '') return;

  const min = Number(input.min);
  const max = Number(input.max);
  const valor = Number(input.value);

  if (valor < min) {
    input.value = min;
  }

  if (valor > max) {
    input.value = max;
  }
}