const sessionModel = require('@qualitaetsradar-models/management/sessions');

module.exports = async function sessionsGetController(req, res) {
  const mandant_id = req.mandant_id;
  const { session_id } = req.params;

  const session = await sessionModel.getSessionById(
    req.pgClient,
    session_id,
    mandant_id
  );

  if (!session) {
    return res.status(404).send('❌ Session nicht gefunden');
  }

  return res.json(session);
};