const ACTIONS = require('@utils/audit/audit.actions');
const { auditCreate, auditError } =
  require('@qualitaetsradar-services/audit/audit.service');

const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect,
  flashWarningAndRedirect
} = require('@utils/flash');

const { mapTicketStatus } = require('@utils/translate.util');

const { freigabeWorkflow } =
  require('@qualitaetsradar-services/actions/freigabe.workflow.service');

const { getFreigegebeneMassnahmen } =
  require('@qualitaetsradar-services/actions/freigegeben.overview.service');

  const { formatDate, nowUTC } = require('@utils/date.util');

/* =====================================================
   🔧 Error Normalizer
===================================================== */
function normalizeError(err) {
  if (!err) {
    return { message: 'Unbekannter Fehler', stack: null };
  }

  if (err instanceof Error) {
    return {
      message: err.message || 'Unbekannter Fehler',
      stack: err.stack || null
    };
  }

  return {
    message:
      typeof err === 'string'
        ? err
        : JSON.stringify(err),
    stack: null
  };
}


/* =====================================================
   🔐 Safe Audit Wrapper
===================================================== */
async function safeAudit(fn, ...args) {
  try {
    await fn(...args);
  } catch (auditErr) {
    console.error('[AUDIT-FAIL] ❌', {
      message: auditErr?.message,
      stack: auditErr?.stack
    });
  }
}


/* =====================================================
   📄 Übersicht
===================================================== */
exports.overviewFreigegeben = async (req, res) => {
  try {

    if (!req.pgClient) {
      throw new Error('PG Client fehlt im Request.');
    }

    const mandant_id =
      req.session?.user?.mandant_id || req.mandant_id;

    const data = await getFreigegebeneMassnahmen({
      pgClient: req.pgClient,
      mandant_id,
      user: req.session.tenantUser,
      query: {
        ...req.query,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20
      }
    });


const now = nowUTC();

data.massnahmen = data.massnahmen.map(m => {
  const dueDateObj = m.due_date ? new Date(m.due_date) : null;
  const isValidDue =
    dueDateObj && !isNaN(dueDateObj.getTime());

  return {
    ...m,
    sitzung_label: formatDate(m.durchfuehrung),
    due_date_label: formatDate(m.due_date),
    overdue:
      Boolean(
        isValidDue &&
        m.ticket_status !== 'closed' &&
        dueDateObj < now
      )
  };
});
    return res.render('actions/actions-freigegeben', {
      layout: 'layout',
      workspaceTitle: data.title,
      workspaceSubtitle:
        'Auditfähige & genehmigte Maßnahmenübersicht',
      title: data.title,
      ...data,
      query: req.query,
      user: req.session.tenantUser,
      mapTicketStatus
        });

  } catch (err) {

    const { message, stack } = normalizeError(err);

    console.error('[overviewFreigegeben] ❌', {
      route: req.originalUrl,
      tenant: req.mandant_id,
      user: req.session?.user?.id,
      message,
      stack
    });

    await safeAudit(
      auditError,
      req,
      req.mandant_id,
      ACTIONS.MASSNAHME_DETAIL.key,
      'Fehler beim Laden freigegebener Maßnahmen',
      {
        entity: 'begehungen_massnahme',
        metadata: { error: message }
      }
    );

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden der freigegebenen Maßnahmen.',
      '/qualitaetsradar/actions/grouped'
    );
  }
};


/* =====================================================
   🚀 Freigabe
===================================================== */
exports.freigeben = async (req, res) => {
  try {

    if (!req.pgClient) {
      throw new Error('PG Client fehlt im Request.');
    }

    const result = await freigabeWorkflow(req);

    await safeAudit(
      auditCreate,
      req,
      req.mandant_id,
      ACTIONS.MASSNAHME_FREIGEGEBEN.key,
      `Maßnahme freigegeben ${result.massnahmeId}`,
      {
        entity: 'begehungen_massnahme',
        metadata: result
      }
    );

    // 🔥 FILTER ERHALTEN
    const { from, to, kategorie } = req.body;

    const query = new URLSearchParams({
      from: from || '',
      to: to || '',
      kategorie: kategorie || ''
    }).toString();

    return flashSuccessAndRedirect(
      req,
      res,
      '✅ Maßnahme freigegeben & Ticket erstellt.',
      `/qualitaetsradar/actions/grouped?${query}`
    );

  } catch (err) {

    const { message, stack } = normalizeError(err);

    console.error('[actions.freigeben] ❌', {
      route: req.originalUrl,
      tenant: req.mandant_id,
      user: req.session?.user?.id,
      message,
      stack
    });

    await safeAudit(
      auditError,
      req,
      req.mandant_id,
      ACTIONS.MASSNAHME_FREIGEGEBEN.key,
      'Fehler beim Freigeben einer Maßnahme',
      {
        entity: 'begehungen_massnahme',
        metadata: { error: message }
      }
    );

    const query = new URLSearchParams({
      from: req.body.from || '',
      to: req.body.to || '',
      kategorie: req.body.kategorie || ''
    }).toString();

    if (
      message.includes('Ähnliche Maßnahmen') ||
      message.includes('uniq_active_massnahme')
    ) {
      return flashWarningAndRedirect(
        req,
        res,
        '⚠️ Für diese Frage im Prüfbereich existiert bereits eine offene Maßnahme.',
        `/qualitaetsradar/actions/grouped?${query}`
      );
    }

    return flashErrorAndRedirect(
      req,
      res,
      message || '❌ Fehler beim Freigeben.',
      `/qualitaetsradar/actions/grouped?${query}`
    );
  }
};