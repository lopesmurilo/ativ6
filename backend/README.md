# API de Gerenciamento de Usuários — Chain of Responsibility com Middlewares

Projeto Backend completo desenvolvido com **Node.js** e **Express.js** para demonstrar na prática a aplicação do padrão de projeto **Chain of Responsibility (Cadeia de Responsabilidade)** utilizando **Middlewares** globais, específicos de rota e um manipulador global de erros.

---

## 1. Objetivo da Aplicação

Demonstrar de forma clara, didática e funcional como funciona o ciclo de vida de uma requisição HTTP no Express:

```text
Request (req) ──► Middleware Global 1 (logger)
                       │ next()
                       ▼
                  Middleware Global 2 (requestInfo)
                       │ next()
                       ▼
                  Middleware de Parsing (express.json)
                       │ next()
                       ▼
                  Middlewares Específicos da Rota (validação)
                       │ next()                    │ erro de validação
                       ▼                           ▼
                  Controller / Service      Resposta 400 (encerra o fluxo)
                       │ erro via next(error)
                       ▼
                  Error Handler Global (4 parâmetros)
                       │
                       ▼
                  Response (res)
```

Cada etapa da cadeia tem uma responsabilidade única e bem definida, podendo:
1. **Continuar** o fluxo chamando `next()`.
2. **Interromper** o fluxo enviando uma resposta HTTP ao cliente (ex.: erro `400`).
3. **Encaminhar um erro** para o manipulador global chamando `next(error)`.

---

## 2. Tecnologias Utilizadas

- **Node.js** — Ambiente de execução JavaScript no servidor.
- **Express.js** — Framework web minimalista baseado em middlewares.
- **JavaScript (CommonJS)** — Linguagem utilizada no projeto.
- **npm** — Gerenciador de pacotes e scripts.
- **dotenv** — Carregamento de variáveis de ambiente a partir de `.env`.
- **nodemon** — Reinício automático do servidor durante o desenvolvimento.
- **Git e GitHub** — Controle de versão e hospedagem do código.

---

## 3. O Padrão Chain of Responsibility

O padrão **Chain of Responsibility** (Cadeia de Responsabilidade) é um padrão comportamental em que uma solicitação passa por uma sequência de manipuladores (*handlers*). Cada manipulador decide se processa a solicitação, se modifica/prepara dados para os próximos elos, se a repassa adiante ou se interrompe a cadeia.

No Express, **cada middleware é um elo dessa cadeia**, recebendo `(req, res, next)`:
- `req`: objeto da requisição (onde middlewares podem ler ou anexar dados, como `req.requestInfo`).
- `res`: objeto da resposta (usado para responder ao cliente e encerrar a cadeia).
- `next`: função que entrega o controle ao próximo elo. Se chamada sem argumentos (`next()`), segue o fluxo normal; se chamada com um erro (`next(err)`), salta diretamente para o middleware de erro global.

---

## 4. Explicação dos Middlewares Implementados

### 4.1 Middlewares Globais (`app.use`)

Executados em **todas** as requisições da aplicação:

1. **Middleware de Log de Acesso (`src/middlewares/logger.js`)**
   - Registra no terminal a data/hora, o método HTTP (`GET`, `POST`, `PUT`, `DELETE`) e a URL acessada (`req.originalUrl`).
   - Escuta o evento `res.on('finish')` para registrar o código de status HTTP final da resposta e o tempo total de execução em milissegundos.
   - Chama `next()` para avançar na cadeia.

2. **Middleware de Informações da Requisição (`src/middlewares/requestInfo.js`)**
   - Gera um identificador único (`requestId`) com `crypto.randomUUID()`.
   - Coleta IP, `User-Agent`, protocolo, host e timestamp ISO, anexando tudo em `req.requestInfo`.
   - Define o cabeçalho HTTP `X-Request-Id` na resposta.
   - Demonstra como um middleware global prepara dados para os próximos elos (como o Controller e a rota `GET /`).

### 4.2 Middlewares Específicos de Rota (`src/middlewares/validation.js`)

Executados **apenas nas rotas configuradas** (`src/routes/userRoutes.js`), **antes** do Controller:

- `validateIdParam`: valida se `:id` na URL é um número inteiro positivo e salva `req.parsedId`.
- `validateRequiredFields`: garante que o corpo JSON contém os campos obrigatórios (`name` e `email`).
- `validateName`: valida que `name` é uma string entre 3 e 100 caracteres e remove espaços extras (`trim()`).
- `validateEmail`: valida o formato do e-mail e normaliza para letras minúsculas (`toLowerCase()`).

Se qualquer regra falhar, o middleware interrompe a cadeia retornando status **`400 Bad Request`** com uma mensagem clara, evitando que dados inválidos cheguem ao Controller/Service.

### 4.3 Manipulador Global de Erros (`src/middlewares/errorHandler.js`)

Middleware especial do Express com **4 parâmetros**: `(err, req, res, next)`.
- Captura erros encaminhados por `next(error)` (como usuário não encontrado `404`, e-mail duplicado `409` ou erros internos `500`), além de JSON malformado (`400`).
- Também trabalha em conjunto com `notFoundHandler`, que captura rotas inexistentes e chama `next(error)` com status `404`.
- Em ambiente de produção (`NODE_ENV=production`), oculta mensagens internas de erros inesperados (`500`) e nunca expõe stack traces ao cliente.
- Padroniza todas as respostas de erro no formato:

```json
{
  "sucesso": false,
  "mensagem": "Ocorreu um erro na aplicação.",
  "erro": "Descrição do erro"
}
```

---

## 5. Estrutura de Pastas

```text
backend/
├── src/
│   ├── middlewares/
│   │   ├── logger.js          # Middleware global de log de acesso
│   │   ├── requestInfo.js     # Middleware global de metadados da requisição
│   │   ├── validation.js      # Middlewares específicos de validação por rota
│   │   └── errorHandler.js    # Manipulador global de erros e rota 404
│   ├── routes/
│   │   └── userRoutes.js      # Rotas de /users com encadeamento de middlewares
│   ├── controllers/
│   │   └── userController.js  # Orquestração HTTP (req/res/next)
│   ├── services/
│   │   └── userService.js     # Regras de negócio e armazenamento em memória
│   ├── utils/
│   │   └── AppError.js        # Classe de erro operacional com statusCode
│   ├── app.js                 # Configuração do Express e ordem da cadeia
│   └── server.js              # Ponto de entrada e inicialização do servidor
├── .env.example               # Exemplo de variáveis de ambiente
├── .gitignore                 # Arquivos ignorados pelo Git
├── package.json               # Dependências e scripts npm
└── README.md                  # Documentação completa do projeto
```

---

## 6. Instalação e Execução Local

### Pré-requisitos
- Node.js (v18 ou superior recomendado)
- npm

### Passos

1. Acesse a pasta do projeto:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. (Opcional) Crie o arquivo `.env` a partir do exemplo:
```bash
cp .env.example .env
```
*(No Windows PowerShell: `Copy-Item .env.example .env`)*

4. Execute o servidor:
- **Modo desenvolvimento (com nodemon):**
```bash
npm run dev
```
- **Modo padrão:**
```bash
npm start
```

O servidor iniciará por padrão em `http://localhost:3000`.

---

## 7. Rotas Disponíveis

| Método | Rota | Middlewares Específicos | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | — | Status da API e visualização de `req.requestInfo` |
| `GET` | `/users` | — | Lista todos os usuários em memória |
| `GET` | `/users/:id` | `validateIdParam` | Busca um usuário pelo ID |
| `POST` | `/users` | `validateRequiredFields`, `validateName`, `validateEmail` | Cadastra um novo usuário |
| `PUT` | `/users/:id` | `validateIdParam`, `validateRequiredFields`, `validateName`, `validateEmail` | Atualiza um usuário existente |
| `DELETE` | `/users/:id` | `validateIdParam` | Remove um usuário pelo ID |
| `GET` | `/test-error` | — | Simula um erro interno capturado pelo Error Handler |

---

## 8. Demonstração do Funcionamento e Exemplos

### Caso 1: Requisição passando pelos middlewares globais (`GET /`)
**Requisição:**
```bash
curl http://localhost:3000/
```
**Resposta (`200 OK`):**
```json
{
  "sucesso": true,
  "mensagem": "API Node.js + Express (Chain of Responsibility com Middlewares) está funcionando!",
  "informacoesDaRequisicao": {
    "requestId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "method": "GET",
    "url": "/",
    "ip": "::1",
    "userAgent": "curl/8.x",
    "protocol": "http",
    "host": "localhost:3000",
    "timestamp": "2026-12-10T10:15:00.000Z"
  }
}
```
**O que ocorre no fluxo:** `logger` registra a entrada -> `requestInfo` preenche `req.requestInfo` e chama `next()` -> a rota `/` responde -> `logger` registra o status `200` e a duração.

---

### Caso 2: Dados válidos passando pela cadeia de validação (`POST /users`)
**Requisição:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Maria Oliveira", "email": "Maria.Oliveira@Email.com"}'
```
**Resposta (`201 Created`):**
```json
{
  "sucesso": true,
  "mensagem": "Usuário cadastrado com sucesso.",
  "dados": {
    "id": 3,
    "name": "Maria Oliveira",
    "email": "maria.oliveira@email.com",
    "criadoEm": "2026-12-10T10:16:00.000Z"
  }
}
```
**O que ocorre no fluxo:** `logger` -> `requestInfo` -> `express.json` -> `validateRequiredFields` (`next()`) -> `validateName` (`next()`) -> `validateEmail` (normaliza o e-mail e chama `next()`) -> `userController.createUser` -> `userService.createUser` -> resposta `201`.

---

### Caso 3: Dados inválidos interrompidos pelo middleware (`POST /users`)
**Requisição:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Jo", "email": "email-invalido"}'
```
**Resposta (`400 Bad Request`):**
```json
{
  "sucesso": false,
  "mensagem": "Erro de validação nos dados enviados.",
  "erro": "O campo \"name\" deve ter entre 3 e 100 caracteres."
}
```
**O que ocorre no fluxo:** `validateRequiredFields` passa e chama `next()`, porém `validateName` detecta o nome curto, responde `400` imediatamente e **não chama `next()`**. Nem `validateEmail` nem o `Controller` são executados!

---

### Caso 4: Parâmetro `:id` inválido na URL (`GET /users/abc`)
**Requisição:**
```bash
curl http://localhost:3000/users/abc
```
**Resposta (`400 Bad Request`):**
```json
{
  "sucesso": false,
  "mensagem": "Erro de validação nos dados enviados.",
  "erro": "O parâmetro \"id\" na URL deve ser um número inteiro positivo."
}
```

---

### Caso 5: Erro encaminhado via `next(error)` e capturado pelo Error Handler (`GET /users/999` e `GET /test-error`)
**Requisição 1 (recurso não encontrado):**
```bash
curl http://localhost:3000/users/999
```
**Resposta (`404 Not Found`):**
```json
{
  "sucesso": false,
  "mensagem": "Ocorreu um erro na aplicação.",
  "erro": "Usuário com ID 999 não encontrado."
}
```

**Requisição 2 (erro interno simulado):**
```bash
curl http://localhost:3000/test-error
```
**Resposta (`500 Internal Server Error` em `development`):**
```json
{
  "sucesso": false,
  "mensagem": "Ocorreu um erro na aplicação.",
  "erro": "Erro interno simulado para testar o Error Handler global."
}
```
*(Em `NODE_ENV=production`, a resposta retorna `"erro": "Erro interno no servidor. Tente novamente mais tarde."` para não expor detalhes internos.)*
