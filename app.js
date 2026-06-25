
// Importando os módulos necessários
require('dotenv').config();

const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const db = require('./db');


// Importando os arquivos de rotas
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const customersRouter = require('./routes/customers');


// Criando a aplicação Express
const app = express();

db.initDatabase().catch((error) => {
  console.error('Falha ao inicializar o banco PostgreSQL:', error.message);
});

// Configurando a view engine e o diretório de views
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Configurando os middlewares
app.use(logger('dev'));
app.use(express.urlencoded({ extended:true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Configurando as rotas
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/customers', customersRouter);

// Capturando erros 404 e encaminhando para o manipulador de erros
app.use((req, res, next) => {
  next(createError(404));
});

// Manipulador de erros
app.use((err, req, res, next) => {
  // definindo variáveis locais, fornecendo erro apenas em desenvolvimento
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // renderizando a página de erro
  res.status(err.status || 500);
  res.render('error');
});
// Exportando a aplicação
module.exports = app;
