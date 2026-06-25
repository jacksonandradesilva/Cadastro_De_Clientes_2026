const express = require('express');
const router = express.Router();

/* GET home page. */
// Rota para a página inicial, renderizando a view 'index' e passando um título
router.get('/', (req, res, next) => {
  res.render('index', { title: 'Express' });
});

module.exports = router;
