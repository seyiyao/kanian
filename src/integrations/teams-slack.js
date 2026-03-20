const express = require('express');
const router = express.Router();
const { notifySlack } = require('../core/automation/notify/slack');

router.post('/slack/command', async (req, res) => {
  const { text, user_name } = req.body;
  if (text.startsWith('status')) {
    await notifySlack('default', `👋 ${user_name} fragt den Systemstatus ab: ✅ Alles läuft!`);
    return res.json({ text: '✅ Systemstatus: Alles in Ordnung.' });
  }
  res.json({ text: '⚠️ Unbekannter Befehl. Versuche: `/kanian status`' });
});

module.exports = router;
