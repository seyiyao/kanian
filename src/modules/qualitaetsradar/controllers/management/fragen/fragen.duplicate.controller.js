const model = require('@qualitaetsradar-models/management/fragen');
const { audit } = require('@utils/audit/audit.helper');
const { flashAndRedirect, flashErrorAndRedirect } = require('@utils/flash');

module.exports = async function duplicateFrage(req, res) {
  const mandant_id = req.session?.user?.mandant_id || req.mandant_id;
  const uuid = req.params.uuid;

  const { kategorie, page } = req.body;

  const query = new URLSearchParams({
    kategorie: kategorie || '',
    page: page || ''
  }).toString();

  try {
    const duplicated = await model.dupliziereFrage(
      req.pgClient,
      uuid,
      mandant_id,
      req.session.tenantUser?.id
    );

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      'DUPLICATE_FRAGE',
      'Frage dupliziert',
      { original_id: uuid, new_id: duplicated.uuid },
      req.originalUrl
    );

    return flashAndRedirect(
      req,
      res,
      'success',
      '✅ Frage erfolgreich dupliziert.',
      `/qualitaetsradar/management/fragen?${query}`
    );

  } catch (err) {

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Duplizieren der Frage.',
      `/qualitaetsradar/management/fragen?${query}`
    );
  }
};