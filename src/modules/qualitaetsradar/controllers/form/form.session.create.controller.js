const { createSession } =
  require('../../models/management/sessions');

const { flashErrorAndRedirect } = require('@utils/flash');
const pruefbereicheModel =
  require('@qualitaetsradar-models/management/pruefbereiche');

/* --------------------------------------------------
   🔒 Guards
-------------------------------------------------- */

function ensurePgClient(req) {
  if (!req.pgClient) {
    const err = new Error('Datenbankverbindung fehlt.');
    err.code = 'NO_PG_CLIENT';
    throw err;
  }
}

function ensureAuthenticated(req) {
  if (!req.tenantUser || !req.mandant_id) {
    const err = new Error('Nicht angemeldet.');
    err.code = 'NOT_AUTHENTICATED';
    throw err;
  }
}

const isUuid = (v) =>
  typeof v === 'string' &&
  /^[0-9a-fA-F-]{36}$/.test(v);

/* --------------------------------------------------
   🧾 SESSION CREATE (SNAPSHOT-PFLICHTIG)
-------------------------------------------------- */

exports.createSession = async (req, res) => {

  let transactionStarted = false;

  try {

    ensureAuthenticated(req);
    ensurePgClient(req);

    const body = req.body || {};

    const pruefbereich_id =
      String(body.pruefbereich_id || '').trim();

    if (!isUuid(pruefbereich_id)) {
      throw new Error('INVALID_PRUEFBEREICH');
    }

    /* --------------------------------------------------
   🔒 Theme Scope prüfen
-------------------------------------------------- */

const pruefbereich =
await pruefbereicheModel.getById(
  req.pgClient,
  req.mandant_id,
  pruefbereich_id
);

if (!pruefbereich) {
throw new Error('PRUEFBEREICH_NOT_FOUND');
}

if (req.themeScope?.themes) {

if (!req.themeScope.themes.includes(pruefbereich.theme)) {
  throw new Error('THEME_SCOPE_DENIED');
}

}
    if (!req.tenantUser?.id) {
      throw new Error('INVALID_USER');
    }

    /* --------------------------------------------------
       🔒 TRANSAKTION
    -------------------------------------------------- */

    await req.pgClient.query('BEGIN');
    transactionStarted = true;

    /* --------------------------------------------------
       1️⃣ Session anlegen
    -------------------------------------------------- */
    const session = await createSession(
      req.pgClient,
      {
        mandant_id: req.mandant_id,
        user_id: req.tenantUser.id,
        user_name:
          req.tenantUser.displayName ||
          req.tenantUser.name ||
          req.tenantUser.fullName ||
          req.tenantUser.email,
        pruefbereich_id
      }
    );

    if (!session || !session.uuid) {
      throw new Error('SESSION_CREATION_FAILED');
    }

    /* --------------------------------------------------
       2️⃣ SNAPSHOT erzeugen
    -------------------------------------------------- */

    await req.pgClient.query(
`
INSERT INTO begehungen_session_fragen (
  session_id,
  frage_uuid,
  position,
  daten
)
SELECT
  $1,
  f.uuid,
  f.position,
  jsonb_build_object(
    'uuid', f.uuid,
    'frage', f.frage,
    'beschreibung', f.beschreibung,
    'pflichtfeld', f.pflichtfeld,
    'pruefbereich_id', f.pruefbereich_id,
    'answer_set_key', f.answer_set_key,
    'answer_set_version', f.answer_set_version
  )
FROM begehungen_fragen f
WHERE f.pruefbereich_id = $2
  AND f.aktiv = true
ORDER BY f.position
`,
      [session.uuid, pruefbereich_id]
    );

    /* --------------------------------------------------
       COMMIT
    -------------------------------------------------- */

    await req.pgClient.query('COMMIT');
    transactionStarted = false;

    /* --------------------------------------------------
       Redirect
    -------------------------------------------------- */

    return res.redirect(
      `/qualitaetsradar/form/render?session_id=${session.uuid}`
    );

  } catch (err) {

    if (transactionStarted) {
      try {
        await req.pgClient.query('ROLLBACK');
      } catch (rollbackErr) {
        console.error(
          '[createSession] ROLLBACK failed:',
          rollbackErr.message
        );
      }
    }

    console.error(
      '[createSession] ❌',
      err.stack || err.message
    );

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Start der Begehung.',
      '/qualitaetsradar/form/start'
    );
  }
};