const express = require('express');
const router = express.Router();
const db = require('../db'); // adjust to your DB connection

router.get('/login', (req, res) => {
  res.render('login');
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [user] = await db.query('SELECT * FROM members WHERE email = ? AND password = ?', [email, password]);
  if (user.length > 0) {
    req.session.user = user[0];
    res.redirect('/dashboard'); // or wherever you want
  } else {
    res.render('login', { error: 'Invalid email or password.' });
  }
});

module.exports = router;