# ISERVICE

Plataforma de serviços no estilo "iFood de serviços": o cliente encontra profissionais avaliados, compara preços e contrata, tudo em um só lugar.

Projeto acadêmico da disciplina **Desenvolvimento de Interfaces** (CEUB), feito com **HTML, CSS e JavaScript puros**, sem frameworks e sem servidor.

> Os profissionais, avaliações e confirmações de pedido são **fictícios**. O site é uma demonstração de interface.

**Autor:** Davy Felipe de Oliveira Duarte

---

## O que o site faz

- **Busca e filtros**: por nome, serviço, bairro, categoria e subcategoria. A busca ignora acentos e maiúsculas.
- **Ordenação**: melhor nota, menor preço ou maior preço.
- **Preço fechado**: modo que mostra só serviços com valor fixo (visita, diária, consulta, sessão, projeto, evento...).
- **Favoritos**: marque profissionais com o coração e filtre só por eles.
- **Contratação**: janela com dia, hora, endereço e quantidade, com o total calculado antes de confirmar (taxa de 10%).
- **Pedidos**: acompanhe o status (aguardando, confirmado, concluído, cancelado) e cancele ou conclua.
- **Login e cadastro**: simulados, com a senha guardada em hash SHA-256.
- **Seja um profissional**: formulário que cadastra um novo profissional na lista.
- **Contato**: formulário com validação do próprio HTML.
- **Carrossel de destaques** com botão de pausar, e carrossel de pedidos frequentes.

## Acessibilidade

- Tema **claro e escuro** (segue o sistema ou escolha manual)
- Ajuste do **tamanho do texto** (90% a 150%) e **alto contraste**
- Link "Pular para o conteúdo" e **navegação completa por teclado** com foco visível
- Rótulos em todos os campos, `aria-pressed`, `aria-current` e avisos para leitores de tela
- Contraste mínimo **AA** (4,5:1)
- Respeito à preferência de **reduzir movimento** do sistema
- Layout **responsivo**, do celular ao desktop

## Estrutura do projeto

```
/
├── index.html   # estrutura: todas as páginas e os modelos (templates)
├── style.css    # aparência, temas e troca de páginas
├── script.js    # comportamento: filtros, pedidos, login, tema
├── dados.js     # dados: categorias e profissionais
└── img/         # fotos dos profissionais (opcional)
```

| Arquivo | Responsabilidade |
|---|---|
| `dados.js` | Só as informações. Para incluir ou editar um profissional, mexa apenas aqui. |
| `index.html` | Todas as páginas já escritas, uma `<section>` para cada, e `<template>` para os cartões. |
| `style.css` | Cores em variáveis CSS (base do tema escuro) e regras que mostram a página certa. |
| `script.js` | Só a parte que se mexe. Precisa vir **depois** do `dados.js`. |

Se a foto de um profissional não existir, o site mostra as iniciais do nome.

## Como funciona

- **Página única**: o JavaScript só escreve o nome da página em `<body data-pagina="...">` e o CSS mostra a seção correspondente. Nada recarrega.
- **Cartões por template**: o desenho do cartão fica no HTML (`<template>`); o JavaScript copia o modelo e preenche os textos.
- **Tema por variáveis**: trocar claro/escuro é trocar o valor das variáveis CSS (`--bg`, `--ink`, `--brand`...).
- **Menu de subcategorias**: montado a partir de `GRUPOS`, em `dados.js`, com um único ouvinte de cliques (delegação de eventos).

## Onde os dados ficam salvos

Não há servidor nem banco de dados. Tudo fica no **`localStorage`** do navegador, que guarda texto por chave. Listas e objetos são convertidos com `JSON.stringify` e lidos com `JSON.parse`.

| Chave | O que guarda |
|---|---|
| `iservice-pedidos` | pedidos feitos |
| `iservice-usuarios` | usuários e hashes das senhas |
| `iservice-sessao` | quem está conectado |
| `iservice-acess` | tema, tamanho do texto e alto contraste |
| `iservice-fav` | favoritos |
| `iservice-pros` | profissionais cadastrados pelo site |
| `iservice-cookies` | aceite do aviso de cookies |

Os dados ficam só naquele navegador e naquele computador. Se o armazenamento estiver bloqueado, o site continua funcionando, só não lembra das escolhas.

## Como executar

Não precisa instalar nada.

1. Baixe ou clone o repositório.
2. Abra o `index.html` no navegador.

Para o **login e cadastro** funcionarem, o navegador exige **https ou localhost**. Duas opções:

- Publicar no **GitHub Pages** (já usa https), ou
- Rodar um servidor local na pasta, por exemplo: `python3 -m http.server 8000` e abrir `http://localhost:8000`.

## Limitações

- O login é uma **simulação**: sem servidor, sem *salt* na senha e sem token de sessão. Qualquer pessoa com acesso ao navegador pode ver ou apagar os dados.
- A confirmação do profissional é simulada com `setTimeout` (3,5 segundos).
- Não há pagamento, notificações nem avaliações reais.

## Próximos passos

- Backend (Node ou Python) com banco de dados
- Autenticação real, com hash seguro (bcrypt ou Argon2), HTTPS e token de sessão
- Avaliações reais de clientes
- Pagamento e notificações para o profissional

## Tecnologias

HTML5 · CSS3 (variáveis, grid, flexbox, `clamp()`, media queries) · JavaScript (ES6+) · Web Crypto API · `localStorage`
