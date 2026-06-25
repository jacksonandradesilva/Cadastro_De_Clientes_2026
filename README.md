# Cadastro de Clientes 2026

Aplicacao web de cadastro de clientes com Node.js, Express, EJS e PostgreSQL.

## Visao geral

O sistema permite cadastrar, editar, listar, pesquisar e excluir clientes.
Agora os dados sao persistidos em banco PostgreSQL.

## Tecnologias

- Node.js
- Express
- EJS
- PostgreSQL
- JavaScript (frontend e backend)
- CSS

## Funcionalidades

- Cadastro de novo cliente
- Edicao de cliente existente
- Exclusao de cliente com confirmacao
- Listagem de clientes em tabela
- Busca por nome, email ou telefone
- Paginacao da listagem
- Interface responsiva
- Notificacoes visuais (toast)

## Estrutura principal

- app.js: configuracao principal do Express
- bin/www: inicializacao do servidor HTTP
- routes/customers.js: rotas de clientes
- db.js: conexao com PostgreSQL e consultas de clientes
- data/init.sql: script opcional para criar tabela customers
- data/db.json: base antiga (usada apenas para migracao)
- scripts/migrate-json-to-postgres.js: migra dados do JSON para PostgreSQL

## Configuracao do PostgreSQL

### 1) Criar banco

Exemplo no terminal do Postgres:

```sql
CREATE DATABASE cadastro_clientes;
```

### 2) Configurar variaveis de ambiente

Copie o arquivo `.env.example` para `.env` e ajuste os dados de acesso.

Exemplo rapido no PowerShell:

```powershell
Copy-Item .env.example .env
```

Variaveis suportadas:

- `DATABASE_URL` (opcional, string completa)
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `DATABASE_SSL` (`true` ou `false`)
- `PORT`

### 3) Exemplo de .env local

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cadastro_clientes
DB_USER=postgres
DB_PASSWORD=123456
DATABASE_SSL=false
PORT=3000
```

Observacao: no arquivo de exemplo atual, a senha padrao esta como `123456`. Ajuste para a senha real do seu PostgreSQL.

## Como executar

### 1) Instalar dependencias

```bash
npm install
```

### 2) Iniciar em modo desenvolvimento

```bash
npm run dev
```

### 3) Iniciar em modo normal

```bash
npm start
```

### 4) Abrir no navegador

```text
http://localhost:3000
```

Se aparecer erro de autenticacao no terminal, revise usuario/senha em `.env`.

## Migrar dados antigos do JSON (opcional)

Se voce ja possui dados em `data/db.json`, rode:

```bash
npm run migrate:json
```

Esse comando:

- cria a tabela `customers` se nao existir
- copia/atualiza os clientes do JSON para o Postgres
- ajusta a sequencia do ID para continuar do ultimo registro

## Rotas principais

### Paginas

- GET /customers: listagem de clientes (com busca e paginacao)
- GET /customers/new: formulario de novo cliente
- GET /customers/new/:id: formulario para editar cliente

### Acoes

- POST /customers/new: cria ou atualiza cliente
- DELETE /customers/:id: exclui cliente

## Parametros de busca e paginacao

Na rota GET /customers:

- search: termo para filtrar por nome, email ou telefone
- page: numero da pagina

Exemplo:

```text
/customers?search=maria&page=2
```

## Scripts disponiveis

- npm start: executa node ./bin/www
- npm run dev: executa npx nodemon ./bin/www
- npm run migrate:json: migra dados de data/db.json para PostgreSQL

## Observacoes importantes

- A tabela `customers` e criada automaticamente na inicializacao da app.
- O arquivo `data/init.sql` existe como opcao para criacao manual.
- O arquivo `data/db.json` agora e legado e usado apenas para migracao.
