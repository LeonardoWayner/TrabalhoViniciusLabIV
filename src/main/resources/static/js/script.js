document.addEventListener("DOMContentLoaded", function () {
  marcarPaginaAtual();
  configurarMenuLateral();
  configurarFiltroProdutos();
});

function marcarPaginaAtual() {
  const links = document.querySelectorAll(".menu a");
  for (const link of links) {
    if (link.pathname === location.pathname) {
      link.classList.add("ativo");
      link.setAttribute("aria-current", "page");
      const grupo = link.closest("details");
      if (grupo) {
        grupo.open = true;
      }
    }
  }
}

function configurarMenuLateral() {
  const botao = document.querySelector("#botaoMenu");
  const fechar = document.querySelector("#fecharMenu");
  const fundo = document.querySelector("#fundoMenu");

  if (!botao || !fechar || !fundo) {
    return;
  }

  function alterarMenu(aberto) {
    document.body.classList.toggle("menu-aberto", aberto);
    botao.setAttribute("aria-expanded", String(aberto));
    (aberto ? fechar : botao).focus();
  }

  botao.addEventListener("click", function () {
    alterarMenu(true);
  });
  fechar.addEventListener("click", function () {
    alterarMenu(false);
  });
  fundo.addEventListener("click", function () {
    alterarMenu(false);
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && document.body.classList.contains("menu-aberto")) {
      alterarMenu(false);
    }
  });
}

function configurarFiltroProdutos() {
  const filtro = document.querySelector("#filtroProduto");
  const tabela = document.querySelector("#tabelaProdutos");
  const contador = document.querySelector("#contadorProdutos");

  if (!filtro || !tabela || !contador) {
    return;
  }

  filtro.addEventListener("input", function () {
    const linhas = tabela.querySelectorAll("tbody tr");
    const busca = filtro.value.trim().toLowerCase();
    let encontrados = 0;

    for (const linha of linhas) {
      const texto = linha.textContent.toLowerCase();
      const deveMostrar = texto.includes(busca);

      linha.hidden = !deveMostrar;
      if (deveMostrar) {
        encontrados += 1;
      }
    }

    contador.textContent = `${encontrados} produto(s) encontrado(s)`;
  });
}
