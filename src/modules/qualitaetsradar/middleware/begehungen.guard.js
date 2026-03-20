'use strict';

const {
  requireQMB
} = require('./requireBegehungenRole');

const requireExecutor =
  require('./requireExecutor');

/**
 * Governance Check
 */
function isGovernance(req) {

  const user = req.tenantUser;

  if (!user) return false;

  if (user.permissions?.includes('ALL')) return true;

  return user.permissions?.includes('begehungen.governance');

}

/**
 * BEGEHUNG LESEN
 * QMB + Expert + Management + Governance
 */
exports.requireBegehungRead = [

  (req, res, next) => {

    const user = req.tenantUser;
    const b = user?.begehungen;

    if (!user) {
      return res.redirect('/auth/login');
    }

    const hasGovernance = isGovernance(req);

    if (

      b?.role === 'qmb' ||
      b?.role === 'expert' ||
      b?.role === 'management' ||
      hasGovernance

    ) {

      return next();

    }

    return res.status(403).render('error', {

      title: 'Zugriff verweigert',
      errorMessage: 'Kein fachlicher Zugriff auf Begehungen.',
      errorCode: 403

    });

  }

];

/**
 * BEGEHUNGEN DURCHFÜHREN
 * QMB + Expert + Management
 */
exports.requireBegehungExecute = [

  requireExecutor

];

/**
 * MAßNAHMEN ERSTELLEN
 * QMB + Expert + Management
 */
exports.requireMassnahmeCreate = [

  requireExecutor

];

/**
 * MAßNAHMEN ÄNDERN
 * QMB + Expert + Management
 */
exports.requireMassnahmeUpdate = [

  requireExecutor

];

/**
 * TICKETS VERKNÜPFEN
 * QMB + Expert + Management
 */
exports.requireTicketLink = [

  requireExecutor

];

/**
 * EXPORT
 * Governance oder Read
 */
exports.requireBegehungExport = [

  (req, res, next) => {

    if (isGovernance(req)) {
      return next();
    }

    return exports.requireBegehungRead[0](req, res, next);

  }

];

/**
 * GOVERNANCE ONLY
 */
exports.requireGovernance = (req, res, next) => {

  if (isGovernance(req)) {

    return next();

  }

  return res.status(403).render('error', {

    title: 'Zugriff verweigert',
    errorMessage: 'Nur Governance-Mitglieder.',
    errorCode: 403

  });

};