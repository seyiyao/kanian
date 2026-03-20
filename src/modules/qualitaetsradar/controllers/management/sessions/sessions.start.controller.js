const sessionModel = require('@qualitaetsradar-models/management/sessions');
const { audit } = require('@utils/audit/audit.helper');

/**
 * ▶️ Session starten (Template-unabhängig)
 */
module.exports = async function sessionsStartController(req, res) {
  const mandant_id = req.mandant_id;
  const user = req.session.tenantUser;

  const { pruefbereich_id } = req.body;

  if (!pruefbereich_id) {
    return res.status(400).send('Prüfbereich bewusst wählen.');
  }

  // Session erzeugen (ohne Template)
  const session = await sessionModel.createSession(req.pgClient, {
    mandant_id,
    user_id: user.id,
    user_name: user.name,
    pruefbereich_id
  });

  // Snapshot läuft im createSession selbst

  await audit(
    user,
    mandant_id,
    req.tenantSlug,
    'START_BEGEHUNG_SESSION',
    `Session gestartet für Prüfbereich ${pruefbereich_id}`,
    {
      event_type: 'CREATE',
      entity: 'session',
      metadata: {
        session_id: session.id,
        pruefbereich_id
      }
    },
    req.originalUrl,
    'Begehungen'
  );

  return res.redirect(`/begehungen/session/${session.id}`);
};