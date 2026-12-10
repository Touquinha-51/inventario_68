// Gerencia e simula os 3 níveis de acesso no front-end: 'visitante', 'usuario', 'admin'
const CHAVE_PERFIL = 'inv68_perfil_ativo';

function aplicarPerfil(perfil) {
  document.body.classList.remove('role-visitante', 'role-usuario', 'role-admin');
  document.body.classList.add(`role-${perfil}`);
  localStorage.setItem(CHAVE_PERFIL, perfil);

  // Atualiza textos dinâmicos da Home conforme o perfil
  const tituloHome = document.getElementById('titulo-home-projetos');
  if (tituloHome) {
    if (perfil === 'usuario') {
      tituloHome.textContent = 'Meus Projetos';
    } else {
      tituloHome.textContent = 'Projetos em Destaque';
    }
  }

  // Atualiza estado dos botões do seletor de teste
  document.querySelectorAll('.seletor-role button').forEach(btn => {
    btn.classList.toggle('ativo', btn.dataset.role === perfil);
  });
}

// Cria barra flutuante de teste de perfil (remover quando integrar com o back-end)
document.addEventListener('DOMContentLoaded', () => {
  const perfilSalvo = localStorage.getItem(CHAVE_PERFIL) || 'usuario';

  const barraTeste = document.createElement('div');
  barraTeste.className = 'seletor-role';
  barraTeste.innerHTML = `
    <span>Visualizar como:</span>
    <button type="button" data-role="visitante">Visitante</button>
    <button type="button" data-role="usuario">Usuário</button>
    <button type="button" data-role="admin">Admin</button>
  `;
  document.body.appendChild(barraTeste);

  barraTeste.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => aplicarPerfil(btn.dataset.role));
  });

  aplicarPerfil(perfilSalvo);
});