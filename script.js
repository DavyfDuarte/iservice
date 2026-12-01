/* ISERVICE - Projeto final de Desenvolvimento de Interfaces
   Aqui fica só a PARTE QUE SE MEXE: cliques, filtros, pedidos, login e acessibilidade.
   A estrutura das páginas está no index.html, os dados estão no dados.js
   e a aparência está no style.css.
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

/* Guarda no navegador sem quebrar o site se o armazenamento estiver bloqueado (aba privada, por exemplo) */
function guardar(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch (erro) {
    // sem armazenamento: o site continua funcionando, só não lembra da escolha
  }
}

/* Atalho para pegar um elemento do HTML pelo id */
function pegar(id) {
  return document.getElementById(id);
}

/* Troca símbolos especiais do texto digitado (evita que vire código HTML) */
function escapar(texto) {
  return String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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
    resultado += partes[i][0];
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

/* Devolve só os profissionais que combinam com categoria, modo, favoritos e busca */
function filtrar() {
  let texto = normalizar(busca);
  let lista = [];
  for (let i = 0; i < PROFISSIONAIS.length; i++) {
    let p = PROFISSIONAIS[i];
    let combinaCategoria = categoria === "" || p.c === categoria;
    let combinaModo = modo === "todos" || UNIDADES_FIXAS.includes(p.u);
    let combinaFav = !soFav || favoritos.includes(p.id);
    let todoTexto = normalizar(p.n + " " + p.s + " " + p.c + " " + p.city + " " + p.b);
    if (combinaCategoria && combinaModo && combinaFav && todoTexto.includes(texto)) {
      lista.push(p);
    }
  }
  // Ordena pela opção escolhida (padrão: nota, maior primeiro)
  lista.sort(function (a, b) {
    if (ordem === "menor") return a.p - b.p;
    if (ordem === "maior") return b.p - a.p;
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
  let lista = filtrar();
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
  let lista = filtrar();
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
  pegar("busca-lista").focus();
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
  guardar("iservice-fav", JSON.stringify(favoritos));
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

/* Clique na categoria: abre o menu (no celular não existe "passar o mouse") */
function clicarCategoria(nome) {
  abrirMenu(nome);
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
  bolinhas[slideAtual].classList.remove("on");
  slideAtual = (slideAtual + passo + slides.length) % slides.length;
  slides[slideAtual].classList.add("ativo");
  bolinhas[slideAtual].classList.add("on");
}

function pausarSlide() {
  pausado = !pausado;
  pegar("btn-pausar").textContent = pausado ? "▶ Retomar" : "⏸ Pausar";
}

/* Troca sozinho a cada 5 segundos, se não estiver pausado */
setInterval(function () {
  if (!pausado) moverSlide(1);
}, 5000);

/* Setas do carrossel "Pedidos mais frequentes" */
function rolarPedidos(direcao) {
  let faixa = pegar("rqs");
  faixa.scrollBy({ left: direcao * faixa.clientWidth * 0.8, behavior: "smooth" });
}

/* ===== 6. CONTRATAÇÃO DE UM SERVIÇO ===== */

/* Lê a quantidade digitada (número inteiro, mínimo 1) */
function lerQuantidade() {
  return Math.max(1, Math.floor(Number(pegar("rq").value) || 1));
}

/* Abre a janela de contratação já com os dados do profissional */
function abrirPedido(id) {
  for (let i = 0; i < PROFISSIONAIS.length; i++) {
    if (PROFISSIONAIS[i].id === id) profissionalAtual = PROFISSIONAIS[i];
  }
  let p = profissionalAtual;
  let amanha = dataLocal(new Date(Date.now() + 86400000));
  pegar("pedido-av").textContent = iniciais(p.n);
  pegar("pedido-av").style.background = corAvatar(p.n);
  pegar("pedido-nome").textContent = p.n;
  pegar("pedido-info").textContent = p.s + " · ★ " + p.r.toFixed(1) + " · " + p.city;
  pegar("pedido-desc").textContent = p.b;
  pegar("pedido-unidade").textContent = p.u;
  pegar("rd").min = amanha;
  pegar("rd").value = amanha;
  pegar("rq").value = 1;
  pegar("ra").value = "";
  pegar("rm").value = "";
  pegar("pedido-erro").textContent = "";
  calcularTotal();
  pegar("janela-pedido").showModal();
}

/* Calcula o subtotal, a taxa de 10% e o total */
function calcularTotal() {
  let quantidade = lerQuantidade();
  let subtotal = profissionalAtual.p * quantidade;
  let taxa = subtotal * 0.1;
  let html = "<div><span>Serviço (" + quantidade + " × " + moeda(profissionalAtual.p) + ")</span><span>" + moeda(subtotal) + "</span></div>";
  html += "<div><span>Taxa ISERVICE (10%)</span><span>" + moeda(taxa) + "</span></div>";
  html += '<div class="t"><span>Total</span><span>' + moeda(subtotal + taxa) + "</span></div>";
  pegar("pedido-resumo").innerHTML = html;
}

/* Confere os campos, guarda o pedido e simula a confirmação do profissional */
function enviarPedido() {
  // Só quem está conectado pode contratar
  if (usuario === "") {
    pegar("janela-pedido").close();
    aviso("Entre na sua conta para contratar.");
    mostrarPagina("login");
    return;
  }
  let endereco = pegar("ra").value.trim();
  let dia = pegar("rd").value;
  let hora = pegar("rt").value;
  if (endereco === "" || dia === "" || hora === "") {
    pegar("pedido-erro").textContent = "Informe dia, hora e endereço.";
    return;
  }
  if (dia < pegar("rd").min) {
    pegar("pedido-erro").textContent = "Escolha uma data a partir de amanhã.";
    return;
  }
  let quantidade = lerQuantidade();
  let pedido = {
    n: profissionalAtual.n,
    c: profissionalAtual.s,
    a: endereco,
    d: dia.split("-").reverse().join("/"), // 2026-11-25 vira 25/11/2026
    t: hora,
    desc: pegar("rm").value.trim(),
    total: profissionalAtual.p * quantidade * 1.1,
    s: "aguardando",
  };
  pedidos.unshift(pedido);
  salvarPedidos();
  pegar("janela-pedido").close();
  aviso("Pedido enviado para " + pedido.n.split(" ")[0]);
  mostrarPagina("pedidos");
  // Depois de 3,5 segundos o profissional "confirma" (simulação)
  setTimeout(function () {
    if (pedido.s === "aguardando") {
      pedido.s = "confirmado";
      salvarPedidos();
      if (paginaAtual === "pedidos") mostrarPedidos();
      atualizarMenu();
      aviso(pedido.n.split(" ")[0] + " confirmou seu pedido");
    }
  }, 3500);
}

/* ===== 7. PEDIDOS ===== */

/* Salva os pedidos no navegador */
function salvarPedidos() {
  guardar("iservice-pedidos", JSON.stringify(pedidos));
}

/* Mostra a lista de pedidos (o desenho do pedido está no <template id="tpl-pedido">) */
function mostrarPedidos() {
  let caixa = pegar("lista-pedidos");
  caixa.replaceChildren();
  pegar("pedidos-vazio").hidden = pedidos.length > 0; // a mensagem "nenhum pedido" já está no HTML
  let textos = { aguardando: "Aguardando confirmação", confirmado: "Confirmado", concluido: "Concluído", cancelado: "Cancelado" };
  let classes = { aguardando: "wait", confirmado: "ok", concluido: "", cancelado: "x" };
  for (let i = 0; i < pedidos.length; i++) {
    let x = pedidos[i];
    let c = pegar("tpl-pedido").content.cloneNode(true);
    c.querySelector("h3").textContent = x.c + " com " + x.n;
    c.querySelector(".quando").textContent = x.d + " \u00e0s " + x.t + " \u00b7 " + x.a;
    c.querySelector(".desc").textContent = "\u201c" + x.desc + "\u201d";
    c.querySelector(".desc").hidden = x.desc === "";
    c.querySelector(".total").textContent = moeda(x.total);
    let tag = c.querySelector(".tag");
    tag.textContent = textos[x.s];
    if (classes[x.s] !== "") tag.classList.add(classes[x.s]);
    let concluir = c.querySelector(".concluir");
    let cancelar = c.querySelector(".cancelar");
    concluir.hidden = x.s !== "confirmado";
    cancelar.hidden = x.s !== "aguardando" && x.s !== "confirmado";
    concluir.onclick = function () {
      mudarStatus(i, "concluido");
    };
    cancelar.onclick = function () {
      mudarStatus(i, "cancelado");
    };
    caixa.appendChild(c);
  }
}

/* Muda o status de um pedido (concluir ou cancelar) */
function mudarStatus(indice, novoStatus) {
  pedidos[indice].s = novoStatus;
  salvarPedidos();
  mostrarPedidos();
  aviso(novoStatus === "concluido" ? "Serviço concluído" : "Pedido cancelado");
}

/* ===== 8. CADASTRO DE PROFISSIONAL ===== */

/* O HTML já confere os campos obrigatórios; aqui guardamos o profissional (também no navegador) */
function cadastrarProfissional(evento) {
  evento.preventDefault(); // não deixa a página recarregar
  PROFISSIONAIS.push({
    id: Date.now(),
    n: pegar("pn").value.trim(),
    s: pegar("ps").value.trim(),
    c: pegar("pc").value,
    r: 5,
    j: 0,
    p: Number(pegar("pp").value),
    u: pegar("pu").value,
    city: pegar("pcity").value.trim(),
    b: pegar("pbio").value.trim() || "Novo no ISERVICE.",
    novo: true, // marca quem foi cadastrado pelo site (para salvar no navegador)
  });
  // Guarda só os cadastrados pelo site; os do dados.js continuam vindo do arquivo
  guardar("iservice-pros", JSON.stringify(PROFISSIONAIS.filter(function (p) { return p.novo; })));
  categoria = pegar("pc").value;
  busca = "";
  preencherNomes();
  aviso("Perfil criado! Você já aparece nas buscas.");
  mostrarPagina("busca");
}

/* ===== 9. CONTATO ===== */

/* O HTML já confere nome, e-mail e tamanho da mensagem */
function enviarContato(evento) {
  evento.preventDefault();
  aviso("Mensagem enviada. Obrigado!");
  pegar("cn").value = "";
  pegar("ce").value = "";
  pegar("cm").value = "";
  mostrarPagina("inicio");
}

/* ===== 10. ACESSIBILIDADE ===== */
/* tema: "" (igual ao sistema), "light" ou "dark" | fonte: 1 = 100% | contraste: true/false */
let tema = "";
let fonte = 1;
let contraste = false;

/* Aplica as escolhas na página e salva no navegador. O CSS reage aos atributos data-theme e data-hc. */
function aplicarAcessibilidade() {
  let html = document.documentElement;
  if (tema !== "") html.dataset.theme = tema;
  else delete html.dataset.theme;
  if (contraste) html.dataset.hc = "1";
  else delete html.dataset.hc;
  document.body.style.zoom = fonte;
  guardar("iservice-acess", JSON.stringify({ tema: tema, fonte: fonte, contraste: contraste }));
}

/* Diz se o tema atual é escuro (escolhido pelo botão ou pelo sistema) */
function estaEscuro() {
  if (tema !== "") return tema === "dark";
  return matchMedia("(prefers-color-scheme:dark)").matches;
}

function alternarTema() {
  tema = estaEscuro() ? "light" : "dark";
  aplicarAcessibilidade();
  atualizarAcessibilidade();
}

/* passo: -0.1 diminui, 0.1 aumenta, 0 volta ao normal (limite de 90% a 150%) */
function mudarFonte(passo) {
  if (passo === 0) fonte = 1;
  else fonte = Math.round(Math.min(1.5, Math.max(0.9, fonte + passo)) * 10) / 10;
  aplicarAcessibilidade();
  atualizarAcessibilidade();
}

function alternarContraste() {
  contraste = !contraste;
  aplicarAcessibilidade();
  atualizarAcessibilidade();
}

/* Atualiza os textos da página de acessibilidade */
function atualizarAcessibilidade() {
  pegar("txt-tema").textContent = estaEscuro() ? "escuro" : "claro";
  pegar("txt-fonte").textContent = Math.round(fonte * 100) + "%";
  pegar("btn-contraste").textContent = contraste ? "Desativar" : "Ativar";
}

/* ===== 11. LOGIN E CADASTRO (simulado, salvo no navegador) ===== */

/* Transforma a senha em um código (hash SHA-256) para não guardar a senha pura */
async function gerarHash(texto) {
  // crypto.subtle só existe em https ou localhost
  if (!window.crypto || !crypto.subtle) {
    throw new Error("Abra o site por https ou localhost para usar o login.");
  }
  let bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  let resultado = "";
  let lista = new Uint8Array(bytes);
  for (let i = 0; i < lista.length; i++) {
    resultado += lista[i].toString(16).padStart(2, "0");
  }
  return resultado;
}

/* Lê os usuários cadastrados: { nome: hashDaSenha } */
function lerUsuarios() {
  try {
    return JSON.parse(localStorage.getItem("iservice-usuarios") || "{}");
  } catch (erro) {
    return {};
  }
}

/* Troca a tela entre "Entrar" e "Cadastre-se" */
function alternarCadastro() {
  cadastro = !cadastro;
  pegar("erro-login").textContent = "";
  atualizarLogin();
}

/* Marca o modo da tela (entrar/cadastro) e se há alguém conectado.
   Os textos dos dois modos já estão no HTML; o CSS mostra os certos (veja #pagina-login no style.css). */
function atualizarLogin() {
  let pagina = pegar("pagina-login");
  pagina.dataset.modo = cadastro ? "cadastro" : "entrar";
  if (usuario !== "") pagina.dataset.logado = "1";
  else delete pagina.dataset.logado;
  pegar("nome-logado").textContent = usuario;
  pegar("lp2").required = cadastro;
}

/* Faz o login ou o cadastro, dependendo da tela */
async function entrar(evento) {
  evento.preventDefault();
  let nome = pegar("lu").value.trim().toLowerCase();
  let senha = pegar("lp").value;
  let erro = pegar("erro-login");
  let usuarios = lerUsuarios();
  let hash = "";
  try {
    hash = await gerarHash(senha);
  } catch (e) {
    erro.textContent = e.message;
    return;
  }

  if (cadastro) {
    if (usuarios[nome]) {
      erro.textContent = "Este usuário já existe. Escolha outro ou entre.";
      return;
    }
    if (senha !== pegar("lp2").value) {
      erro.textContent = "As senhas não conferem.";
      return;
    }
    usuarios[nome] = hash;
    guardar("iservice-usuarios", JSON.stringify(usuarios));
  } else if (usuarios[nome] !== hash) {
    erro.textContent = "Usuário ou senha incorretos. Se ainda não tem conta, cadastre-se.";
    return;
  }

  usuario = nome;
  cadastro = false;
  guardar("iservice-sessao", nome);
  pegar("lp").value = "";
  pegar("lp2").value = "";
  erro.textContent = "";
  aviso("Bem-vindo, " + nome);
  mostrarPagina("inicio");
}

/* Desconecta o usuário */
function sair() {
  usuario = "";
  try {
    localStorage.removeItem("iservice-sessao");
  } catch (erro) {}
  mostrarPagina("inicio");
}

/* ===== 12. COOKIES ===== */
function aceitarCookies() {
  guardar("iservice-cookies", "sim");
  pegar("cookies").hidden = true;
}

/* ===== 13. INÍCIO DO SITE ===== */
/* Recupera o que estava salvo no navegador */
try {
  pedidos = JSON.parse(localStorage.getItem("iservice-pedidos") || "[]");
  for (let i = 0; i < pedidos.length; i++) {
    if (pedidos[i].s === "aguardando") pedidos[i].s = "confirmado"; // pedido antigo já foi confirmado
  }
  usuario = localStorage.getItem("iservice-sessao") || "";
  favoritos = JSON.parse(localStorage.getItem("iservice-fav") || "[]");
  let salvo = JSON.parse(localStorage.getItem("iservice-acess") || "{}");
  if (salvo.tema !== undefined) tema = salvo.tema;
  if (salvo.fonte !== undefined) fonte = salvo.fonte;
  if (salvo.contraste !== undefined) contraste = salvo.contraste;
  // Profissionais cadastrados em visitas anteriores
  let extras = JSON.parse(localStorage.getItem("iservice-pros") || "[]");
  for (let i = 0; i < extras.length; i++) PROFISSIONAIS.push(extras[i]);
  pegar("cookies").hidden = localStorage.getItem("iservice-cookies") === "sim";
} catch (erro) {
  pegar("cookies").hidden = false;
}

preencherNomes();
aplicarAcessibilidade();
mostrarPagina("inicio");
