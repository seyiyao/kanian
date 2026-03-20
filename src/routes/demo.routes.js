// src/routes/demo.routes.js
const express = require('express');
const router = express.Router();

router.get('/demo-login/:slug', (req, res) => {
  const slug = req.params.slug;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return res.status(400).send('❌ Ungültiger Tenant-Slug');
  }

  req.session.tenant = slug;
  console.log(`✅ Mandant "${slug}" wurde in Session gespeichert.`);
  res.send(`✅ Du bist nun mit Mandant "${slug}" verbunden.`);
});

module.exports = router;
