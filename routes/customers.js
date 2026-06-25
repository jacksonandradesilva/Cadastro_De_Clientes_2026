const db = require('../db');
const express = require('express');
const router = express.Router();



router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await db.deleteCustomer(req.params.id);

    if (!deleted) {
      return res.sendStatus(404);
    }

    return res.sendStatus(204);
  } catch (error) {
    return next(error);
  }
});




router.post('/new', async (req, res, next) => {
  try {
    const payload = {
      name: req.body.name,
      address: req.body.address,
      phone: req.body.phone,
      email: req.body.email,
    };

    if (req.body.id) {
      await db.updateCustomer(req.body.id, payload);
    } else {
      await db.addCustomer(payload.name, payload.address, payload.phone, payload.email);
    }

    return res.redirect('/customers');
  } catch (error) {
    return next(error);
  }
});



router.get('/new/:id', async (req, res, next) => {
  try {
    const id = req.params.id;

    if (id) {
      const customer = await db.getCustomer(id);
      if (!customer) {
        return res.redirect('/customers');
      }

      return res.render('newCustomer', { title: 'EDITAR CLIENTE', customer });
    }

    return res.render('newCustomer', { title: 'CADASTRO DE NOVO CLIENTE', customer: {} });
  } catch (error) {
    return next(error);
  }
});

router.get('/new', (req, res, next) => {
  res.render('newCustomer', { title: 'CADASTRO DE NOVO CLIENTE', customer:{} });
});

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').toString().trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const result = await db.getCustomers({
      search,
      page,
      pageSize: 8,
    });

    return res.render('customers', {
      title: 'LISTA DE CLIENTES',
      data: result.data,
      summary: result.summary,
    });
  } catch (error) {
    return next(error);
  }
});




module.exports = router;
