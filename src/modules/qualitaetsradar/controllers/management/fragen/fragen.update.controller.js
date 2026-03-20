const { updateFrageGuard } =
  require('@qualitaetsradar-services/management/fragen/frage.update.guard.service');

const { audit } = require('@utils/audit/audit.helper');
const { flashAndRedirect, flashErrorAndRedirect } =
  require('@utils/flash');

  module.exports = async function updateFrage(req, res) {

    console.log('\n══════════════════════════════');
    console.log('🟦 UPDATE_FRAGE CONTROLLER START');
    console.log('Route UUID:', req.params.uuid);
    console.log('Body:', req.body);
    console.log('Headers:', req.headers);
  
    const mandant_id =
      req.session?.user?.mandant_id || req.mandant_id;
  
    console.log('Mandant ID:', mandant_id);
    console.log('User ID:', req.session?.user?.id);
    console.log('TenantSlug:', req.tenantSlug);
  
    const frageId = req.params.uuid;
  
    const { kategorie, page } = req.body || {};
  
    const query = new URLSearchParams({
      kategorie: kategorie || '',
      page: page || ''
    }).toString();
  
    try {
  
      if (!mandant_id) {
        throw new Error('❌ Nicht autorisiert.');
      }
  
      const answerSetsModel = require('@tenant/system/answerSets.model');

      let answerSetVersion = null;
      
      if (req.body.answer_set_key) {
        const latest = await answerSetsModel.getLatestAnswerSet(
          req.pgClient,
          req.body.answer_set_key
        );
      
        if (!latest) {
          throw new Error('❌ Ungültiges Antwortset.');
        }
      
        answerSetVersion = latest.version;
      }
      
      const dataPayload = {
        frage: req.body.frage,
        beschreibung: req.body.beschreibung || null,
        pflichtfeld: req.body.pflichtfeld === 'on',
        negativ_bis: req.body.negativ_bis
          ? parseInt(req.body.negativ_bis, 10)
          : null,
        answer_set_key: req.body.answer_set_key,
        answer_set_version: answerSetVersion
      };
  
      console.log('🟦 DataPayload → Guard:', dataPayload);
  
      const result = await updateFrageGuard({
        pgClient: req.pgClient,
        uuid: frageId,
        mandant_id,
        data: dataPayload,
        updated_by: req.session.tenantUser?.id
      });
  
      console.log('🟦 Guard Result:', result);
  
      await audit(
        req.tenantUser,
        mandant_id,
        req.tenantSlug,
        'FRAGE_UPDATED',
        'Frage aktualisiert',
        {
          event_type: 'UPDATE',
          entity: 'begehungen_fragen',
          metadata: {
            frage_id: frageId,
            change_type: result.type
          }
        },
        req.originalUrl,
        'Qualitaetsradar'
      );
      console.log('🟦 UPDATE SUCCESS');
  
      return flashAndRedirect(
        req,
        res,
        'success',
        result.type === 'structural'
          ? '✅ Struktur geändert – neue Frage erzeugt.'
          : '✅ Frage erfolgreich aktualisiert.',
        `/qualitaetsradar/management/fragen?${query}`
      );
  
    } catch (err) {
  
      console.error('🟥 UPDATE_FRAGE_ERROR STACK:', err);
      console.error('🟥 UPDATE_FRAGE_ERROR MESSAGE:', err.message);
  
      return flashErrorAndRedirect(
        req,
        res,
        err.message || '❌ Fehler beim Aktualisieren.',
        `/qualitaetsradar/management/fragen?${query}`
      );
    }
  };