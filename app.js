/**
 * JR Motos Grau — lógica do site
 * Depende de js/produtos.js (array PRODUTOS) já carregado antes deste arquivo.
 */

const WHATSAPP_NUMERO = "5511945280126";

/* ----------------------------- Utilidades ------------------------------ */

function linkWhatsApp(mensagem) {
  return "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(mensagem);
}

function linkWhatsAppGenerico() {
  return linkWhatsApp("Olá, JR Motos Grau! Gostaria de mais informações sobre as peças disponíveis.");
}

function linkWhatsAppProduto(produto) {
  return linkWhatsApp(
    "Olá, JR Motos Grau! Tenho interesse no produto " + produto.nome +
    ", código " + produto.sku +
    ". Gostaria de confirmar o preço atual, a disponibilidade e a compatibilidade com minha moto."
  );
}

function normalizar(texto) {
  return (texto || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function formatarPreco(valor) {
  if (typeof valor !== "number") return "Consulte o preço";
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

const prefereMenosMovimento =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Leve inclinação 3D do cartão, acompanhando o mouse — some com
 * "prefers-reduced-motion" ativado para não atrapalhar quem prefere
 * menos animação na tela.
 */
function aplicarInclinacao(cartao) {
  if (prefereMenosMovimento) return;
  const intensidadeGraus = 7;

  cartao.addEventListener("mousemove", (evento) => {
    const retangulo = cartao.getBoundingClientRect();
    const posX = evento.clientX - retangulo.left;
    const posY = evento.clientY - retangulo.top;
    const rotX = ((posY / retangulo.height) - 0.5) * -intensidadeGraus * 2;
    const rotY = ((posX / retangulo.width) - 0.5) * intensidadeGraus * 2;
    cartao.style.transform =
      "perspective(900px) rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg) translateY(-6px)";
  });

  cartao.addEventListener("mouseleave", () => {
    cartao.style.transform = "";
  });
}

function produtosPublicados() {
  return PRODUTOS.filter((p) => p.statusPublicacao === "publicado");
}

/* ------------------------- Cartão de produto ---------------------------- */

function criarCardProduto(produto, indice) {
  const card = document.createElement("article");
  card.className = "cartao-produto";
  if (!prefereMenosMovimento && typeof indice === "number") {
    card.classList.add("entrada");
    card.style.animationDelay = Math.min(indice * 45, 400) + "ms";
  }

  const foto = document.createElement("div");
  foto.className = "foto-produto";
  if (produto.imagem) {
    const img = document.createElement("img");
    img.src = "assets/images/products/" + produto.imagem;
    img.alt = produto.nome;
    img.loading = "lazy";
    img.onerror = function () {
      foto.classList.add("sem-foto");
      img.remove();
    };
    foto.appendChild(img);
  } else {
    foto.classList.add("sem-foto");
  }
  const placeholder = document.createElement("span");
  placeholder.className = "foto-placeholder";
  placeholder.textContent = "Foto em atualização";
  foto.appendChild(placeholder);

  const corpo = document.createElement("div");
  corpo.className = "corpo-produto";

  const categoria = document.createElement("span");
  categoria.className = "etiqueta-categoria";
  categoria.textContent = produto.categoria + " · " + produto.sku;

  const nome = document.createElement("h3");
  nome.className = "nome-produto";
  nome.textContent = produto.nome;

  const preco = document.createElement("span");
  preco.className = "preco-produto";
  preco.textContent = formatarPreco(produto.precoVenda);

  corpo.appendChild(categoria);
  corpo.appendChild(nome);
  corpo.appendChild(preco);

  if (produto.statusCompatibilidade === "pendente") {
    const aviso = document.createElement("span");
    aviso.className = "aviso-compatibilidade";
    aviso.textContent = "Compatibilidade pendente de confirmação — consulte antes de comprar";
    corpo.appendChild(aviso);
  }

  const botao = document.createElement("a");
  botao.className = "botao botao-solido botao-bloco";
  botao.href = linkWhatsAppProduto(produto);
  botao.target = "_blank";
  botao.rel = "noopener";
  botao.textContent = "Consultar no WhatsApp";
  corpo.appendChild(botao);

  card.appendChild(foto);
  card.appendChild(corpo);
  aplicarInclinacao(card);
  return card;
}

/* ------------------------------ Página inicial --------------------------- */

function renderizarDestaques() {
  const grade = document.getElementById("grade-destaques");
  if (!grade) return;
  const destaques = produtosPublicados().slice(0, 4);
  grade.innerHTML = "";
  destaques.forEach((produto, indice) => grade.appendChild(criarCardProduto(produto, indice)));
}

/* -------------------------------- Catálogo -------------------------------- */

const estadoCatalogo = {
  busca: "",
  categoria: "all",
  ordenar: "nome"
};

function popularFiltroCategorias() {
  const select = document.getElementById("filtro-categoria");
  if (!select) return;
  const categorias = Array.from(new Set(produtosPublicados().map((p) => p.categoria))).sort();
  categorias.forEach((categoria) => {
    const option = document.createElement("option");
    option.value = categoria;
    option.textContent = categoria;
    select.appendChild(option);
  });
}

function produtosFiltrados() {
  const termo = normalizar(estadoCatalogo.busca);
  let lista = produtosPublicados().filter((p) => {
    const bateCategoria = estadoCatalogo.categoria === "all" || p.categoria === estadoCatalogo.categoria;
    const textoBusca = normalizar(
      [p.sku, p.nome, p.categoria, p.modelosCompativeis].filter(Boolean).join(" ")
    );
    const bateBusca = termo.length === 0 || textoBusca.indexOf(termo) !== -1;
    return bateCategoria && bateBusca;
  });

  if (estadoCatalogo.ordenar === "preco_asc") {
    lista = lista.slice().sort((a, b) => (a.precoVenda ?? Infinity) - (b.precoVenda ?? Infinity));
  } else if (estadoCatalogo.ordenar === "preco_desc") {
    lista = lista.slice().sort((a, b) => (b.precoVenda ?? -Infinity) - (a.precoVenda ?? -Infinity));
  } else {
    lista = lista.slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }
  return lista;
}

function renderizarCatalogo() {
  const grade = document.getElementById("grade-catalogo");
  const contador = document.getElementById("contador-resultados");
  const semResultados = document.getElementById("sem-resultados");
  if (!grade) return;

  const lista = produtosFiltrados();

  grade.innerHTML = "";
  lista.forEach((produto, indice) => grade.appendChild(criarCardProduto(produto, indice)));

  if (contador) {
    contador.textContent = lista.length === 1 ? "1 peça encontrada" : lista.length + " peças encontradas";
  }

  const vazio = lista.length === 0;
  grade.hidden = vazio;
  if (semResultados) semResultados.hidden = !vazio;
}

function iniciarCatalogo() {
  const campoBusca = document.getElementById("campo-busca");
  const filtroCategoria = document.getElementById("filtro-categoria");
  const filtroOrdenar = document.getElementById("filtro-ordenar");
  const botaoLimpar = document.getElementById("botao-limpar-filtros");

  popularFiltroCategorias();

  if (campoBusca) {
    campoBusca.addEventListener("input", (evento) => {
      estadoCatalogo.busca = evento.target.value;
      renderizarCatalogo();
    });
  }
  if (filtroCategoria) {
    filtroCategoria.addEventListener("change", (evento) => {
      estadoCatalogo.categoria = evento.target.value;
      renderizarCatalogo();
    });
  }
  if (filtroOrdenar) {
    filtroOrdenar.addEventListener("change", (evento) => {
      estadoCatalogo.ordenar = evento.target.value;
      renderizarCatalogo();
    });
  }
  if (botaoLimpar) {
    botaoLimpar.addEventListener("click", () => {
      estadoCatalogo.busca = "";
      estadoCatalogo.categoria = "all";
      estadoCatalogo.ordenar = "nome";
      if (campoBusca) campoBusca.value = "";
      if (filtroCategoria) filtroCategoria.value = "all";
      if (filtroOrdenar) filtroOrdenar.value = "nome";
      renderizarCatalogo();
    });
  }

  renderizarCatalogo();
}

/* --------------------------- Itens comuns a todas as páginas --------------------------- */

function ligarLinksWhatsAppGenericos() {
  document.querySelectorAll("[data-wa-generico]").forEach((elemento) => {
    elemento.href = linkWhatsAppGenerico();
  });
}

function iniciarMenuMobile() {
  const botao = document.getElementById("botao-menu");
  const menu = document.getElementById("menu-navegacao");
  if (!botao || !menu) return;
  botao.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", aberto ? "true" : "false");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  ligarLinksWhatsAppGenericos();
  iniciarMenuMobile();
  renderizarDestaques();
  iniciarCatalogo();
});


/* ===== MOVIMENTO DO FUNDO COM O MOUSE ===== */

(() => {
  const raiz = document.documentElement;

  // Não executa o efeito em dispositivos sem mouse.
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    return;
  }

  let quadroPendente = false;
  let x = 0;
  let y = 0;

  document.addEventListener("mousemove", (evento) => {
    x = (evento.clientX / window.innerWidth - 0.5) * -18;
    y = (evento.clientY / window.innerHeight - 0.5) * -12;

    if (quadroPendente) return;

    quadroPendente = true;

    requestAnimationFrame(() => {
      raiz.style.setProperty("--mouse-x", `${x}px`);
      raiz.style.setProperty("--mouse-y", `${y}px`);
      quadroPendente = false;
    });
  });
})();
