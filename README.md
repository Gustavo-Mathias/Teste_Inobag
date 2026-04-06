# Painel de Controle do Dispenser

Aplicação full-stack que simula a comunicação com um dispenser (vending machine).
Permite enviar comandos de entrega e acompanhar eventos em tempo real via WebSocket.

---

## O que a aplicação faz

- Você configura o endereço do dispenser (host, porta e nome)
- Clica em **"Entregar"** em qualquer uma das 4 posições (A1, A2, B1, B2)
- O frontend manda a requisição para o **backend** (.NET)
- O backend repassa o comando para o dispenser externo
- Eventos de sensores e entregas aparecem em tempo real na área de alertas

---

## Tecnologias usadas

| Parte      | Tecnologia                              |
|------------|-----------------------------------------|
| Backend    | C# · .NET 8 · ASP.NET Core Web API     |
| Frontend   | React 18 · TypeScript · Vite            |

---

## Pré-requisitos

Antes de começar, você precisa ter instalado na sua máquina:

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) — para rodar o backend
- [Node.js 20+](https://nodejs.org/) — para rodar o frontend

Para verificar se estão instalados, abra o terminal e rode:

```bash
dotnet --version   # deve mostrar 8.x.x
node --version     # deve mostrar 20.x.x ou superior
```

---

## Como executar o Backend

Abra um terminal, navegue até a pasta do backend e execute:

```bash
cd backend/DispenserApi
dotnet restore
dotnet run
```

Você vai ver uma mensagem parecida com esta:

```
Now listening on: http://localhost:5000
Application started.
```

Isso significa que o backend está rodando e pronto para receber requisições.

> **O que o backend faz?**
> Ele recebe o comando do frontend (`POST /api/delivery`) e repassa para o dispenser
> no endereço que você configurar na tela. Por exemplo:
> `http://localhost:8083/v1/dispenser/delivery/?name=dispenser_1`

---

## Como executar o Frontend

Abra **outro terminal** (deixe o do backend aberto), navegue até a pasta do frontend e execute:

```bash
cd frontend/dispenser-ui
npm install
npm run dev
```

Você vai ver:

```
  VITE ready in ...ms
  ➜  Local: http://localhost:5173/
```

Abra o navegador em **http://localhost:5173** e a aplicação vai aparecer.

> **Primeira vez rodando?** O `npm install` baixa as dependências do projeto.
> Nas próximas vezes você pode pular esse passo e ir direto para o `npm run dev`.

---

## Como testar localmente (sem um dispenser real)

O projeto inclui dois servidores de simulação (mock) para você testar tudo sem hardware:

### Mock do dispenser HTTP (porta 8083)

Simula o dispenser que recebe os comandos de entrega. Execute em um terminal separado:

```powershell
# Windows — PowerShell
powershell -ExecutionPolicy Bypass -File scripts/mock-dispenser.ps1
```

### Mock do servidor WebSocket (porta 9001)

Simula os eventos em tempo real (sensores, entregas). Execute em outro terminal:

```bash
cd scripts
npm install        # apenas na primeira vez
node mock-websocket.js
```

### Ordem recomendada para subir tudo

| Terminal | Comando | O que faz |
|----------|---------|-----------|
| 1 | `node scripts/mock-websocket.js` | Eventos WebSocket em tempo real |
| 2 | `powershell -File scripts/mock-dispenser.ps1` | Simula o dispenser HTTP |
| 3 | `cd backend/DispenserApi && dotnet run` | Backend .NET |
| 4 | `cd frontend/dispenser-ui && npm run dev` | Interface no navegador |

Acesse **http://localhost:5173** e clique em **"Entregar"** em qualquer posição.
Você vai ver os alertas aparecendo em tempo real na parte inferior da tela.

---

## Estrutura do projeto

```
├── backend/
│   └── DispenserApi/         # API REST em C# .NET 8
│       ├── Controllers/      # Recebe as requisições HTTP
│       ├── Services/         # Lógica de comunicação com o dispenser
│       ├── DTOs/             # Formato dos dados de entrada e saída
│       ├── Models/           # Modelos internos
│       ├── Exceptions/       # Tipos de erro do domínio
│       └── Middleware/       # Tratamento global de erros
│
├── frontend/
│   └── dispenser-ui/         # SPA em React + TypeScript
│       └── src/
│           ├── components/   # Partes visuais da tela
│           ├── hooks/        # Lógica reutilizável (WebSocket, delivery)
│           ├── services/     # Comunicação HTTP com o backend
│           └── types/        # Definições de tipos TypeScript
│
└── scripts/
    ├── mock-websocket.js     # Servidor WebSocket de simulação
    └── mock-dispenser.ps1    # Servidor HTTP de simulação do dispenser
```

---

## Melhorias possíveis

Estas são funcionalidades que poderiam ser adicionadas numa versão futura:

| O que melhorar | Por quê |
|----------------|---------|
| **Autenticação** | Atualmente qualquer pessoa pode chamar o endpoint. Adicionar uma API key ou token protegeria o sistema |
| **URL do WebSocket configurável** | Hoje está fixo em `ws://localhost:9001`. Poderia ser um campo na tela, igual ao host do dispenser |
| **Retry na entrega** | Se o dispenser não responder, o sistema poderia tentar de novo automaticamente antes de mostrar erro |
| **Persistência de alertas** | Os alertas somem ao recarregar a página. Salvar no `localStorage` os manteria entre sessões |
| **Variáveis de ambiente** | As URLs estão no código. O ideal é lê-las de um arquivo `.env` para facilitar a troca entre ambientes (dev, produção) |
| **Mais posições** | O sistema suporta apenas A1, A2, B1 e B2. Tornar isso configurável permitiria dispensers maiores |
