// 📁 src/modules/qualitaetsradar/controllers/form/form.submit.controller.js

const { formular: formularModel } = require('../../models');
const sessionModel =
  require('@qualitaetsradar-models/management/sessions');

const actionsService = require('../../services/actions.service');
const pruefbereicheModel =
  require('@qualitaetsradar-models/management/pruefbereiche');

const sanitizeHtml = require('sanitize-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');

const { assertFachbereichAccess } =
  require('@utils/rbac/fachbereich.guard');

const answerSetsModel = require('@tenant/system/answerSets.model');

/* --------------------------------------------------
   Guards
-------------------------------------------------- */

function ensurePgClient(req) {
  if (!req.pgClient) throw new Error('NO_PG_CLIENT');
}

function ensureAuthenticated(req) {
  if (!req.tenantUser) throw new Error('NOT_AUTHENTICATED');
}

const isUuid = (v) =>
  typeof v === 'string' &&
  /^[0-9a-fA-F-]{36}$/.test(v);

/* --------------------------------------------------
   FORM SUBMIT
-------------------------------------------------- */

exports.submitFormular = async (req, res) => {

  try {

    ensureAuthenticated(req);
    ensurePgClient(req);

    const mandant_id = req.mandant_id;

    const body = req.body || {};

    const session_id = String(
      body.session_id ||
      req.query?.session_id ||
      ''
    ).trim();

    if (!isUuid(session_id)) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Ungültige Session.',
        '/qualitaetsradar/form/start'
      );
    }

    const session =
      await sessionModel.getSessionById(
        req.pgClient,
        session_id,
        mandant_id
      );

    if (!session) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Session nicht gefunden.',
        '/qualitaetsradar/form/start'
      );
    }

    /* --------------------------------------------------
       Snapshot Guard
    -------------------------------------------------- */

    const { rowCount } = await req.pgClient.query(
      'SELECT 1 FROM begehungen_session_fragen WHERE session_id = $1 LIMIT 1',
      [session.uuid]
    );

    if (rowCount === 0) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Formular ist ungültig oder veraltet.',
        '/qualitaetsradar/form/start'
      );
    }

    const pruefbereich_id = session.pruefbereich_id;

    const kategorie =
      await pruefbereicheModel.getById(
        req.pgClient,
        mandant_id,
        pruefbereich_id
      );

    if (!kategorie) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Prüfbereich nicht gefunden.',
        '/qualitaetsradar/form/start'
      );
    }

    assertFachbereichAccess(
      req.tenantUser,
      kategorie
    );

    /* --------------------------------------------------
       Fragen laden
    -------------------------------------------------- */

    const fragen =
      await formularModel.getFragenBySession(
        req.pgClient,
        mandant_id,
        session.uuid
      );

    /* --------------------------------------------------
       Antworten normalisieren
    -------------------------------------------------- */

    let antwortenIncoming = body.antworten || [];

    if (!Array.isArray(antwortenIncoming)) {
      antwortenIncoming = Object.values(antwortenIncoming);
    }

    const incomingByFrageId = new Map();

    for (const raw of antwortenIncoming) {

      if (raw?.frage_id && isUuid(raw.frage_id)) {

        incomingByFrageId.set(raw.frage_id, {
          antwort: raw.antwort,
          kommentar: raw.kommentar
        });

      }
    }

    /* --------------------------------------------------
       Pflichtfragen prüfen
    -------------------------------------------------- */

    for (const f of fragen) {

      if (!f.pflichtfeld) continue;

      const incoming = incomingByFrageId.get(f.uuid);

      if (!incoming) {

        return flashErrorAndRedirect(
          req,
          res,
          '❌ Bitte alle Pflichtfragen beantworten.',
          `/qualitaetsradar/form/render?session_id=${session.uuid}`
        );

      }

      const val = incoming.antwort;

      const isEmpty =
        val == null ||
        (typeof val === 'string' && !val.trim()) ||
        (Array.isArray(val) && val.length === 0);

      if (isEmpty) {

        return flashErrorAndRedirect(
          req,
          res,
          '❌ Bitte alle Pflichtfragen beantworten.',
          `/qualitaetsradar/form/render?session_id=${session.uuid}`
        );

      }

    }

    /* --------------------------------------------------
       Antworten speichern
    -------------------------------------------------- */

    for (const f of fragen) {

      const incoming = incomingByFrageId.get(f.uuid);

      if (!incoming) continue;

      const kommentar = incoming.kommentar
        ? sanitizeHtml(String(incoming.kommentar), {
            allowedTags: [],
            allowedAttributes: {}
          })
        : null;

      let antwortValue = incoming.antwort;
      let antwortCheck = '';

      let component = 'TextInput';

      if (f.answer_set_key && f.answer_set_version) {

        const as = await answerSetsModel.getAnswerSet(
          req.pgClient,
          f.answer_set_key,
          f.answer_set_version
        );

        if (as?.scale_definition?.component) {
          component = as.scale_definition.component;
        }

      }

      if (
        antwortValue !== null &&
        typeof antwortValue === 'object' &&
        !Array.isArray(antwortValue)
      ) {
        antwortValue = Object.values(antwortValue);
      }

      if (component === 'CheckboxGroup') {

        const arr = Array.isArray(antwortValue)
          ? antwortValue
          : antwortValue != null
            ? [antwortValue]
            : [];

        const cleaned = arr
          .filter(v => v !== null && v !== undefined && v !== '')
          .map(v => String(v).trim());

        antwortValue = JSON.stringify(cleaned);
        antwortCheck = cleaned.join(', ');

      } else {

        antwortValue =
          antwortValue == null
            ? null
            : String(antwortValue).trim();

        antwortCheck = antwortValue ?? '';

      }

      await formularModel.saveAntwort(req.pgClient, {

        mandant_id,
        session_id: session.uuid,
        frage_id: f.uuid,
        antwort: antwortValue,
        kommentar,
        form_nr: session.form_nr,
        user_id: req.tenantUser.id

      });

      await actionsService.checkAndAddVorschlag(
        req.pgClient,
        {
          mandant_id,
          session_id: session.uuid,
          frage_id: f.uuid,
          antwort: antwortCheck,
          kommentar,
          user_id: req.tenantUser.id,
          form_nr: session.form_nr,
          tenantSlug: req.tenantSlug,
          url: req.originalUrl
        }
      );

    }

    /* --------------------------------------------------
       Audit
    -------------------------------------------------- */

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      AUDIT.CHECKLIST_SUBMIT.key,
      'Formular gespeichert',
      {
        event_type: AUDIT.CHECKLIST_SUBMIT.category,
        session_id,
        pruefbereich_id
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    return flashSuccessAndRedirect(
      req,
      res,
      '✅ Formular erfolgreich gespeichert.',
      `/qualitaetsradar/session/${session.uuid}`
    );

  } catch (err) {

    console.error('[submitFormular] ❌', err.stack || err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Speichern des Formulars.',
      '/qualitaetsradar/form/start'
    );

  }

};