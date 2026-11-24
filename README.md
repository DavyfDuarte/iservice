# ISERVICE

Marketplace de serviços feito como **projeto final de Desenvolvimento de Interfaces (2/2026)**.
O cliente encontra profissionais de várias categorias, compara preços e contrata o serviço direto pelo site.

> Projeto acadêmico: os profissionais e as avaliações são **fictícios**.

## Funcionalidades

- Busca por nome, serviço ou bairro (funciona sem acento: "psicologo" acha "Psicólogo")
- 10 categorias com menu de subcategorias e filtro de **preço fechado**
- Cartões de profissionais com nota, serviços feitos e preço
- Contratação com data, hora, endereço e resumo do valor (taxa de 10% paga pelo cliente)
- Página **Pedidos** com status (aguardando, confirmado, concluído, cancelado)
- Login e cadastro simulados (senha guardada como hash SHA-256)
- Cadastro de novos profissionais (ficam salvos no navegador)
- Carrossel de destaques com botão de pausar
- Acessibilidade: tema claro/escuro, tamanho do texto, alto contraste, foco visível, link "Pular para o conteúdo" e respeito a "reduzir movimento"
- Layout responsivo (celular e computador)

## Estrutura do projeto

```
iservice/
├── index.html    # estrutura das páginas (uma <section> para cada)
├── style.css     # aparência, temas e responsividade
├── dados.js      # categorias e profissionais (editar aqui)
├── script.js     # cliques, filtros, pedidos, login e acessibilidade
└── img/          # fotos (carlos.png, rafael.png, marcos.png, eletricista.png)
```

## Como rodar no VS Code

1. Abra a pasta do projeto no VS Code (`Arquivo > Abrir Pasta`).
2. Instale a extensão **Live Server** (Ritwick Dey).
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Também funciona abrindo o `index.html` direto no navegador, mas o **login precisa de `localhost` ou `https`**.
Por isso use o Live Server e evite abrir por IP da rede (`http://192.168...`).

## Como editar os dados

- **Adicionar ou editar profissional:** altere a lista `PROFISSIONAIS` em `dados.js`.
- **Foto:** coloque o arquivo em `img/` e informe `foto: "img/nome.png"`. Sem foto (ou se o arquivo não existir), o site mostra as iniciais do nome.
- **Categorias e subcategorias:** altere `GRUPOS` em `dados.js`.
- **Preço fechado:** as unidades que contam como valor fixo ficam em `UNIDADES_FIXAS`.

O `dados.js` precisa vir **antes** do `script.js` no `index.html`.

## Onde os dados ficam salvos

Não há servidor. Tudo é guardado no `localStorage` do navegador:

| Chave | Conteúdo |
|---|---|
| `iservice-pedidos` | pedidos feitos |
| `iservice-usuarios` | usuários e hash das senhas |
| `iservice-sessao` | usuário conectado |
| `iservice-pros` | profissionais cadastrados pelo site |
| `iservice-acess` | tema, tamanho do texto e contraste |
| `iservice-cookies` | aceite do aviso de cookies |

Para limpar tudo: `F12 > Application > Local Storage > Clear`.

## Limitações conhecidas

- O login é **simulado**. Guardar hash no navegador não é segurança real; um sistema de verdade precisaria de servidor.
- Os dados de cada pessoa ficam só no navegador dela.
- O aumento de texto usa `zoom`, que não funciona em todos os navegadores antigos.

## Tecnologias

HTML5, CSS3 (variáveis, grid, flexbox) e JavaScript puro, sem frameworks nem bibliotecas.
Fonte: Source Sans 3 (Google Fonts).

## Autor

Davy, curso de Ciência da Computação (CEUB).
Disciplina: Desenvolvimento de Interfaces, Prof. Felipe Batista da Silva.