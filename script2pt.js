/*
   PARTE 2 DE 2 (servicos.js): as ações do usuário.
   Precisa ser carregado DEPOIS de dados.js e script.js, porque usa as
   variáveis e funções deles (e a seção 13 inicia o site). */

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
  localStorage.setItem("iservice-pedidos", JSON.stringify(pedidos));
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
  localStorage.setItem("iservice-pros", JSON.stringify(PROFISSIONAIS.filter(function (p) { return p.novo; })));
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
  localStorage.setItem("iservice-acess", JSON.stringify({ tema: tema, fonte: fonte, contraste: contraste }));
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
  return JSON.parse(localStorage.getItem("iservice-usuarios") || "{}");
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
    localStorage.setItem("iservice-usuarios", JSON.stringify(usuarios));
  } else if (usuarios[nome] !== hash) {
    erro.textContent = "Usuário ou senha incorretos. Se ainda não tem conta, cadastre-se.";
    return;
  }

  usuario = nome;
  cadastro = false;
  localStorage.setItem("iservice-sessao", nome);
  pegar("lp").value = "";
  pegar("lp2").value = "";
  erro.textContent = "";
  aviso("Bem-vindo, " + nome);
  mostrarPagina("inicio");
}

/* Desconecta o usuário */
function sair() {
  usuario = "";
  localStorage.removeItem("iservice-sessao");
  mostrarPagina("inicio");
}

/* ===== 12. COOKIES ===== */
function aceitarCookies() {
  localStorage.setItem("iservice-cookies", "sim");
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
