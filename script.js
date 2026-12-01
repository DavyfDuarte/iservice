/*
   PARTE 1 DE 2 (script.js): o site e a navegação.
   A parte 2 está em servicos.js (contratação, pedidos, login etc.).

   Não existe servidor: tudo fica salvo no navegador (localStorage).
   COMO FUNCIONA:
   - Todas as páginas já estão escritas no index.html (uma <section> para cada).
   - O JavaScript só esconde todas e mostra a página escolhida (função mostrarPagina).
   - As listas (profissionais e pedidos) são montadas aqui com um laço "for". */

/* ===== 1. VARIÁVEIS (o que o site precisa lembrar) ===== */
let paginaAtual = "inicio"; // página que está aparecendo
let categoria = ""; // categoria escolhida no filtro
let busca = ""; // texto da busca
let modo = "todos"; // "todos" ou "fixo" (só preço fechado)
let ordem = "nota"; // "nota", "menor" ou "maior" (ordem da lista)
let soFav = false; // true = mostra só os favoritos
let favoritos = []; // ids dos profissionais favoritos
let usuario = ""; // nome de quem está conectado
let cadastro = false; // true = a tela de login está no modo cadastro
let pedidos = []; // pedidos feitos
let profissionalAtual = null; // profissional que está na janela de contratação
let siteIniciado = false; // vira true depois da primeira página (evita foco no título ao abrir o site)

/* Atalho para pegar um elemento do HTML pelo id */
function pegar(id) {
  return document.getElementById(id);
}

/* Troca símbolos especiais do texto digitado (evita que vire código HTML) */
function escapar(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Tira acentos e deixa em minúsculas (assim "psicologo" acha "Psicólogo") */
function normalizar(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/* Escreve um número como dinheiro (ex.: R$ 90,00) */
function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/* Pega as duas primeiras iniciais do nome (Carlos Mendes -> CM) */
function iniciais(nome) {
  let partes = nome.trim().split(/\s+/); // /\s+/ aceita espaços duplicados
  let resultado = "";
  for (let i = 0; i < partes.length && i < 2; i++) {
    if (partes[i] !== "") resultado += partes[i][0]; // nome vazio daria "undefined"
  }
  return resultado.toUpperCase();
}

/* Gera uma cor diferente para cada nome (cor do círculo do avatar) */
function corAvatar(nome) {
  let soma = 0;
  for (let i = 0; i < nome.length; i++) {
    soma += nome.charCodeAt(i);
  }
  return "hsl(" + ((soma * 37) % 360) + " 45% 38%)";
}

/* Escreve uma data local como AAAA-MM-DD (toISOString usaria UTC e erraria o dia à noite) */
function dataLocal(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/* Mostra uma mensagem rápida na tela (some em 2,6 segundos) */
function aviso(mensagem) {
  let caixa = document.createElement("div");
  caixa.className = "toast";
  caixa.setAttribute("role", "status"); // leitores de tela leem a mensagem
  caixa.textContent = mensagem;
  document.body.appendChild(caixa);
  setTimeout(function () {
    caixa.remove();
  }, 2600);
}

/* ===== 2. NAVEGAÇÃO ENTRE PÁGINAS ===== */

/* Mostra uma página (inicio, busca, pedidos, profissional, contato, acessibilidade ou login) */
function mostrarPagina(nome) {
  document.body.dataset.pagina = nome; // o CSS mostra só a página escolhida (veja body[data-pagina] no style.css)
  paginaAtual = nome;
  fecharMenu();

  // Cada página precisa preparar o seu conteúdo antes de aparecer
  if (nome === "inicio") mostrarDestaques();
  if (nome === "busca") mostrarProfissionais();
  if (nome === "pedidos") mostrarPedidos();
  if (nome === "acessibilidade") atualizarAcessibilidade();
  if (nome === "login") atualizarLogin();

  atualizarMenu();
  scrollTo(0, 0);

  // Leva o foco para o título da página (ajuda quem usa teclado ou leitor de tela)
  if (siteIniciado) {
    let titulo = document.querySelector("#pagina-" + nome + " h1");
    if (titulo) {
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
    }
  }
  siteIniciado = true;
}

/* Marca no menu a página atual, o modo escolhido e a categoria escolhida */
function atualizarMenu() {
  let botoes = document.querySelectorAll("nav button[data-pagina]");
  for (let i = 0; i < botoes.length; i++) {
    botoes[i].setAttribute("aria-current", botoes[i].dataset.pagina === paginaAtual);
  }
  pegar("modo-todos").setAttribute("aria-pressed", modo === "todos");
  pegar("modo-fixo").setAttribute("aria-pressed", modo === "fixo");
  let cats = document.querySelectorAll(".cat");
  for (let i = 0; i < cats.length; i++) {
    let nome = cats[i].dataset.c;
    if (nome === "Preço fechado") cats[i].setAttribute("aria-pressed", modo === "fixo");
    else cats[i].setAttribute("aria-pressed", categoria === nome);
  }
  pegar("qtd-pedidos").textContent = pedidos.length > 0 ? " (" + pedidos.length + ")" : "";
  pegar("nome-entrar").textContent = usuario !== "" ? usuario : "Entrar";
}

/* Botão "Voltar" e logotipo: limpa os filtros e volta para o início */
function voltarInicio() {
  categoria = "";
  busca = "";
  modo = "todos";
  soFav = false;
  pegar("busca-inicio").value = "";
  mostrarPagina("inicio");
}

/* Menu "Como funciona?": vai para o início e rola até a seção */
function irParaComo() {
  mostrarPagina("inicio");
  pegar("como").scrollIntoView();
}

/* ===== 3. FILTRO E LISTA DE PROFISSIONAIS ===== */

/* Devolve só os profissionais que combinam com categoria, modo, favoritos e busca.
   Com paraDestaque = true (página inicial), ignora busca, categoria e favoritos
   e sempre ordena pela nota — assim "Mais bem avaliados" não muda com a ordem da busca. */
function filtrar(paraDestaque) {
  let texto = paraDestaque ? "" : normalizar(busca).trim(); // espaços sozinhos não filtram nada
  let lista = [];
  for (let i = 0; i < PROFISSIONAIS.length; i++) {
    let p = PROFISSIONAIS[i];
    let combinaCategoria = paraDestaque || categoria === "" || p.c === categoria;
    let combinaModo = modo === "todos" || UNIDADES_FIXAS.includes(p.u);
    let combinaFav = paraDestaque || !soFav || favoritos.includes(p.id);
    let todoTexto = normalizar(p.n + " " + p.s + " " + p.c + " " + p.city + " " + p.b);
    if (combinaCategoria && combinaModo && combinaFav && todoTexto.includes(texto)) {
      lista.push(p);
    }
  }
  // Ordena pela opção escolhida (padrão: nota, maior primeiro)
  let ordemUsada = paraDestaque ? "nota" : ordem;
  lista.sort(function (a, b) {
    if (ordemUsada === "menor") return a.p - b.p;
    if (ordemUsada === "maior") return b.p - a.p;
    return b.r - a.r;
  });
  return lista;
}

/* Monta o cartão de um profissional a partir do <template id="tpl-cartao"> do index.html.
   O desenho do cartão fica no HTML; aqui só preenchemos os textos. */
function criarCartao(p) {
  let c = pegar("tpl-cartao").content.cloneNode(true);
  let av = c.querySelector(".av");
  av.style.background = corAvatar(p.n);
  c.querySelector(".ini").textContent = iniciais(p.n);
  // Se a foto não carregar, ela é removida e as iniciais continuam aparecendo
  if (p.foto) {
    let img = document.createElement("img");
    img.src = p.foto;
    img.alt = "";
    img.onerror = function () {
      img.remove();
    };
    av.appendChild(img);
  }
  c.querySelector("h3").textContent = p.n;
  c.querySelector(".serv").textContent = p.s + " \u00b7 " + p.city;
  c.querySelector(".star").textContent = "\u2605 " + p.r.toFixed(1);
  c.querySelector(".qtd").textContent = p.j;
  c.querySelector(".valor").textContent = moeda(p.p);
  c.querySelector(".un").textContent = "por " + p.u;
  let eFav = favoritos.includes(p.id);
  let fav = c.querySelector(".favbtn");
  fav.setAttribute("aria-pressed", eFav);
  fav.setAttribute("aria-label", "Favoritar " + p.n);
  fav.textContent = eFav ? "\u2665" : "\u2661";
  fav.onclick = function () {
    alternarFavorito(p.id);
  };
  c.querySelector(".contratar").onclick = function () {
    abrirPedido(p.id);
  };
  return c;
}

/* Preenche a lista da página de busca */
function mostrarProfissionais() {
  let lista = filtrar(false);
  let caixa = pegar("lista-profissionais");
  caixa.replaceChildren();
  for (let i = 0; i < lista.length; i++) {
    caixa.appendChild(criarCartao(lista[i]));
  }
  pegar("vazio-busca").hidden = lista.length > 0; // a mensagem "Nenhum resultado" já está escrita no HTML
  pegar("contador").textContent = lista.length + (lista.length === 1 ? " profissional encontrado" : " profissionais encontrados");
  // Só reescreve o campo se o valor for diferente (assim o cursor não pula enquanto a pessoa digita)
  if (pegar("busca-lista").value !== busca) pegar("busca-lista").value = busca;
  pegar("ordem").value = ordem;
  pegar("btn-fav-filtro").setAttribute("aria-pressed", soFav);
}

/* Preenche "Mais bem avaliados" na página inicial (3 melhores notas) */
function mostrarDestaques() {
  let lista = filtrar(true);
  let caixa = pegar("lista-destaque");
  caixa.replaceChildren();
  for (let i = 0; i < lista.length && i < 3; i++) {
    caixa.appendChild(criarCartao(lista[i]));
  }
}

/* Coloca os nomes dos profissionais na lista de sugestões do campo de busca (<datalist>) */
function preencherNomes() {
  let html = "";
  for (let i = 0; i < PROFISSIONAIS.length; i++) {
    html += '<option value="' + escapar(PROFISSIONAIS[i].n) + '">';
  }
  pegar("lista-nomes").innerHTML = html;
}

/* ===== 4. BUSCA, CATEGORIAS E MENU DE SUBCATEGORIAS ===== */

/* Busca feita pelo campo grande da página inicial */
function buscarDaHome() {
  busca = pegar("busca-inicio").value;
  categoria = "";
  mostrarPagina("busca");
}

/* Atualiza a lista enquanto a pessoa digita na página de busca */
function aoDigitar() {
  busca = pegar("busca-lista").value;
  mostrarProfissionais();
}

/* Muda a ordem da lista (melhor nota, menor preço, maior preço) */
function mudarOrdem() {
  ordem = pegar("ordem").value;
  mostrarProfissionais();
}

/* Liga ou desliga o filtro "só favoritos" */
function alternarSoFavoritos() {
  soFav = !soFav;
  mostrarProfissionais();
}

/* Marca ou desmarca um profissional como favorito (fica salvo no navegador) */
function alternarFavorito(id) {
  let pos = favoritos.indexOf(id);
  if (pos === -1) favoritos.push(id);
  else favoritos.splice(pos, 1);
  // O localStorage pode falhar (modo privado, armazenamento cheio): o site continua funcionando
  try {
    localStorage.setItem("iservice-fav", JSON.stringify(favoritos));
  } catch (erro) {
    aviso("Não foi possível salvar os favoritos neste navegador.");
  }
  if (paginaAtual === "busca") mostrarProfissionais();
  else mostrarDestaques();
}

/* Botões de buscas populares */
function buscarPopular(nome) {
  busca = nome;
  categoria = "";
  mostrarPagina("busca");
}

/* Abre o menu de subcategorias de uma categoria */
function abrirMenu(nome) {
  let grupo = null;
  for (let i = 0; i < GRUPOS.length; i++) {
    if (GRUPOS[i].n === nome) grupo = GRUPOS[i];
  }
  if (grupo === null || !grupo.subs) {
    fecharMenu();
    return;
  }
  // Os botões usam data-sub e data-cat (sem onclick em texto): nomes com apóstrofo não quebram
  let html = '<div class="megah"><b>' + escapar(nome) + '</b><button class="btn sm alt" onclick="fecharMenu()">Fechar ✕</button></div>';
  html += '<div class="megag">';
  for (let titulo in grupo.subs) {
    html += "<div><h3>" + escapar(titulo) + "</h3><ul>";
    let itens = grupo.subs[titulo];
    for (let i = 0; i < itens.length; i++) {
      html += '<li><button data-sub="' + escapar(itens[i]) + '">' + escapar(itens[i]) + "</button></li>";
    }
    html += "</ul></div>";
  }
  html += '</div><button class="btn sm" data-cat="' + escapar(nome) + '">Ver todos em ' + escapar(nome) + "</button>";
  pegar("mega").innerHTML = html;
  // Marca a categoria com o menu aberto
  let cats = document.querySelectorAll(".cat");
  for (let i = 0; i < cats.length; i++) {
    cats[i].setAttribute("aria-expanded", cats[i].dataset.c === nome);
  }
}

/* Fecha o menu de subcategorias */
function fecharMenu() {
  pegar("mega").innerHTML = "";
  let cats = document.querySelectorAll(".cat");
  for (let i = 0; i < cats.length; i++) {
    cats[i].setAttribute("aria-expanded", "false");
  }
}

/* Um único "ouvinte" cuida de todos os cliques dentro do menu de subcategorias */
pegar("mega").addEventListener("click", function (e) {
  let sub = e.target.closest("[data-sub]");
  let cat = e.target.closest("[data-cat]");
  if (sub) escolherSubcategoria(sub.dataset.sub);
  else if (cat) escolherCategoria(cat.dataset.cat);
});

/* Clique na categoria: abre o menu (no celular não existe "passar o mouse").
   Clicar de novo na mesma categoria fecha o menu. */
function clicarCategoria(nome) {
  let aberta = document.querySelector('.cat[aria-expanded="true"]');
  if (aberta && aberta.dataset.c === nome) fecharMenu();
  else abrirMenu(nome);
}

/* Filtra por uma categoria inteira */
function escolherCategoria(nome) {
  categoria = nome;
  busca = "";
  mostrarPagina("busca");
}

/* Filtra por uma subcategoria (o nome dela vira o texto da busca) */
function escolherSubcategoria(nome) {
  categoria = "";
  busca = nome;
  mostrarPagina("busca");
}

/* Botão "Preço fechado" da barra de categorias */
function escolherPrecoFechado() {
  modo = "fixo";
  categoria = "";
  busca = "";
  mostrarPagina("busca");
}

/* Abas da faixa superior: todos os profissionais ou só preço fechado */
function mudarModo(novoModo) {
  modo = novoModo;
  if (paginaAtual !== "inicio") mostrarPagina("busca");
  else {
    mostrarDestaques();
    atualizarMenu();
  }
}

/* A tecla Esc fecha o menu */
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") fecharMenu();
});

/* ===== 5. CARROSSEL DE DESTAQUES ===== */
/* Os 3 slides estão no HTML. Aqui só trocamos qual deles tem a classe "ativo". */
let slideAtual = 0;
let pausado = matchMedia("(prefers-reduced-motion:reduce)").matches; // respeita "reduzir movimento"
if (pausado) pegar("btn-pausar").textContent = "▶ Retomar"; // o botão já começa com o texto certo

function moverSlide(passo) {
  let slides = document.querySelectorAll(".car .slide");
  let bolinhas = document.querySelectorAll("#dots span");
  if (slides.length === 0) return; // carrossel não está na tela
  slides[slideAtual].classList.remove("ativo");
  if (bolinhas[slideAtual]) bolinhas[slideAtual].classList.remove("on");
  slideAtual = (slideAtual + passo + slides.length) % slides.length;
  slides[slideAtual].classList.add("ativo");
  if (bolinhas[slideAtual]) bolinhas[slideAtual].classList.add("on");
}

function pausarSlide() {
  pausado = !pausado;
  pegar("btn-pausar").textContent = pausado ? "▶ Retomar" : "⏸ Pausar";
}

/* Troca sozinho a cada 5 segundos, se não estiver pausado e se a página inicial estiver aberta */
setInterval(function () {
  if (!pausado && paginaAtual === "inicio") moverSlide(1);
}, 5000);

/* Setas do carrossel "Pedidos mais frequentes" */
function rolarPedidos(direcao) {
  let faixa = pegar("rqs");
  faixa.scrollBy({ left: direcao * faixa.clientWidth * 0.8, behavior: "smooth" });
}
