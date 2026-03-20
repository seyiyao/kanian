'use strict';

const SecurityEvents = require('@shared/constants/securityEvents');
const { logSecurityEvent } = require('@shared/services/securityEvent.service');

async function auditLoginFailed(req, data) {

  await logSecurityEvent(
    req,
    SecurityEvents.LOGIN_FAILED,
    data
  );

}

async function auditLoginSuccess(req, userId) {

  await logSecurityEvent(
    req,
    SecurityEvents.LOGIN_SUCCESS,
    { user_id: userId }
  );

}

async function auditAccountLocked(req, userId) {

  await logSecurityEvent(
    req,
    SecurityEvents.ACCOUNT_LOCKED,
    { user_id: userId }
  );

}

module.exports = {
  auditLoginFailed,
  auditLoginSuccess,
  auditAccountLocked
};