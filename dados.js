/* ISERVICE - DADOS DO SITE
   Este arquivo guarda só as INFORMAÇÕES (categorias e profissionais).
   O script.js lê esses dados e mostra na tela.
   Para incluir ou editar um profissional, mexa apenas aqui.
   Importante: no index.html, o dados.js precisa vir ANTES do script.js. */

/* ---------- 1. CATEGORIAS E SUBCATEGORIAS ----------
   Cada grupo tem um nome (n) e, opcionalmente, subcategorias (subs).
   "subs" é um objeto: o título da coluna do menu e a lista de itens dela.
   O grupo "Preço fechado" não tem subs: ele só liga o filtro de preço fixo. */
const GRUPOS = [
  {
    n: "Assistência técnica",
    subs: {
      "Aparelhos Eletrônicos": ["Aparelho de Som", "Câmera", "Home Theater", "Televisão", "Video Game"],
      Eletrodomésticos: ["Ar Condicionado", "Geladeira e Freezer", "Máquina de Lavar", "Microondas", "Máquina de Costura"],
      "Informática e Telefonia": ["Notebook", "Celular", "Tablet", "Impressora", "Cabeamento e Redes"],
    },
  },
  {
    n: "Aulas",
    subs: {
      Escolar: ["Matemática", "Física", "Português", "Reforço escolar"],
      Idiomas: ["Inglês", "Espanhol"],
      Música: ["Violão", "Piano"],
    },
  },
  {
    n: "Autos",
    subs: {
      Mecânica: ["Mecânico", "Freios", "Troca de óleo"],
      Estética: ["Lavagem", "Polimento"],
    },
  },
  {
    n: "Consultoria",
    subs: {
      Jurídica: ["Consultoria Jurídica"],
      Financeira: ["Contabilidade", "Planejamento financeiro"],
      Negócios: ["Marketing", "Abertura de empresa"],
    },
  },
  {
    n: "Design e Tecnologia",
    subs: {
      Design: ["Designer gráfica", "Logotipo"],
      Tecnologia: ["Site", "Aplicativo"],
    },
  },
  {
    n: "Eventos",
    subs: {
      Registro: ["Fotografia", "Vídeo"],
      Festas: ["Buffet", "DJ", "Decoração"],
    },
  },
  {
    n: "Moda e beleza",
    subs: {
      Beleza: ["Manicure", "Pedicure", "Cabelo"],
      Moda: ["Costureira", "Ajuste de roupas"],
    },
  },
  {
    n: "Reformas e reparos",
    subs: {
      "Elétrica e hidráulica": ["Eletricista", "Encanador", "Chuveiro"],
      Acabamento: ["Pintor", "Montador"],
    },
  },
  {
    n: "Saúde",
    subs: {
      Mente: ["Psicólogo"],
      Corpo: ["Fisioterapia", "Nutricionista", "Personal trainer"],
    },
  },
  {
    n: "Serviços Domésticos",
    subs: {
      Casa: ["Diarista", "Limpeza", "Passadoria"],
      Jardim: ["Jardinagem", "Poda"],
    },
  },
  { n: "Preço fechado" },
];

/* Formas de cobrança que contam como "preço fechado" (valor fixo, sem surpresa) */
const UNIDADES_FIXAS = ["visita", "diária", "atendimento", "consulta", "sessão", "projeto", "evento"];

/* ---------- 2. PROFISSIONAIS (dados fictícios) ----------
   Campos de cada profissional:
   id = número único | n = nome | foto = imagem na pasta img/ (opcional)
   c = categoria | s = serviço que faz | r = nota (0 a 5)
   j = serviços já feitos | p = preço | u = unidade de cobrança
   city = bairro | b = descrição curta
   Se a foto não existir, o site mostra as iniciais do nome. */
const PROFISSIONAIS = [
  { id: 1, n: "Carlos Mendes", foto: "img/carlos.png", c: "Reformas e reparos", s: "Eletricista", r: 4.9, j: 212, p: 90, u: "visita", city: "Asa Norte", b: "Instalações, chuveiros, quadros de luz e reparos urgentes." },
  { id: 2, n: "Rafael Souza", foto: "img/rafael.png", c: "Reformas e reparos", s: "Eletricista", r: 4.7, j: 98, p: 70, u: "visita", city: "Taguatinga", b: "Tomadas, lustres e ventiladores de teto." },
  { id: 3, n: "Marcos Lima", foto: "img/marcos.png", c: "Reformas e reparos", s: "Encanador", r: 4.8, j: 154, p: 80, u: "visita", city: "Águas Claras", b: "Vazamentos, torneiras, descargas e desentupimento." },
  { id: 4, n: "Josefa Alves", c: "Serviços Domésticos", s: "Diarista", r: 5.0, j: 301, p: 150, u: "diária", city: "Asa Sul", b: "Limpeza completa, pós-obra e passadoria." },
  { id: 5, n: "Patrícia Rocha", c: "Serviços Domésticos", s: "Diarista", r: 4.6, j: 67, p: 130, u: "diária", city: "Guará", b: "Limpeza residencial e de escritórios." },
  { id: 6, n: "Anderson Pires", c: "Reformas e reparos", s: "Pintor", r: 4.8, j: 120, p: 45, u: "m²", city: "Lago Norte", b: "Pintura interna, externa, textura e massa corrida." },
  { id: 7, n: "Valdir Santos", c: "Serviços Domésticos", s: "Jardinagem", r: 4.7, j: 88, p: 110, u: "hora", city: "Sobradinho", b: "Poda, grama, paisagismo e manutenção mensal." },
  { id: 8, n: "Tiago Ferraz", c: "Reformas e reparos", s: "Montador", r: 4.9, j: 176, p: 60, u: "hora", city: "Asa Norte", b: "Guarda-roupas, camas, painéis e prateleiras." },
  { id: 9, n: "Camila Duarte", c: "Moda e beleza", s: "Manicure", r: 4.9, j: 240, p: 55, u: "atendimento", city: "Noroeste", b: "Manicure, pedicure e alongamento, em domicílio." },
  { id: 10, n: "Lucas Barreto", c: "Aulas", s: "Aula de Matemática", r: 4.8, j: 73, p: 80, u: "hora", city: "Online", b: "Reforço de matemática e física, ensino médio." },
  { id: 11, n: "Henrique Costa", c: "Saúde", s: "Psicólogo", r: 4.7, j: 130, p: 180, u: "sessão", city: "Asa Sul", b: "Psicoterapia online e presencial para adultos." },
  { id: 12, n: "Fernanda Lopes", c: "Aulas", s: "Aula de Português", r: 4.8, j: 96, p: 70, u: "hora", city: "Online", b: "Português, redação e preparação para vestibular e concursos." },
  { id: 13, n: "Beatriz Nogueira", c: "Consultoria", s: "Consultoria Jurídica", r: 4.7, j: 54, p: 200, u: "consulta", city: "Plano Piloto", b: "Orientação jurídica em contratos, família e consumidor." },
  { id: 14, n: "Eduardo Nunes", c: "Assistência técnica", s: "Técnico de ar condicionado", r: 4.8, j: 143, p: 120, u: "visita", city: "Ceilândia", b: "Instalação, limpeza e conserto de ar condicionado e geladeira." },
  { id: 15, n: "Bruno Tavares", c: "Assistência técnica", s: "Técnico de informática", r: 4.6, j: 89, p: 90, u: "visita", city: "Samambaia", b: "Notebook, celular, impressora e redes." },
  { id: 16, n: "Mariana Teixeira", c: "Design e Tecnologia", s: "Designer gráfica", r: 4.9, j: 58, p: 250, u: "projeto", city: "Online", b: "Logotipos, redes sociais e identidade visual." },
  { id: 17, n: "Rogério Campos", c: "Autos", s: "Mecânico", r: 4.7, j: 110, p: 150, u: "visita", city: "Guará", b: "Revisão, freios, troca de óleo e diagnóstico." },
  { id: 18, n: "Larissa Prado", c: "Eventos", s: "Fotografia", r: 4.9, j: 70, p: 400, u: "evento", city: "Lago Sul", b: "Fotografia de casamentos, aniversários e eventos." },
];
