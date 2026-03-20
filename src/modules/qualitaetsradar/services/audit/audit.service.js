const audit = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');

function auditView(req, tenantId, action, description, metadata = {}) {
  return audit(
    req.tenantUser,
    tenantId,
    req.tenantSlug,
    action,
    description,
    {
      event_type: EventType.VIEW,
      entity: metadata.entity || null,
      metadata
    },
    req.originalUrl,
    'Qualitaetsradar'
  );
}

function auditError(req, tenantId, action, description, metadata = {}) {
  return audit(
    req.tenantUser,
    tenantId,
    req.tenantSlug,
    action,
    description,
    {
      event_type: EventType.SYSTEM_ERROR,
      entity: metadata.entity || null,
      metadata
    },
    req.originalUrl,
    'Qualitaetsradar'
  );
}

function auditCreate(req, tenantId, action, description, metadata = {}) {
  return audit(
    req.tenantUser,
    tenantId,
    req.tenantSlug,
    action,
    description,
    {
      event_type: EventType.CREATE,
      entity: metadata.entity || null,
      metadata
    },
    req.originalUrl,
    'Qualitaetsradar'
  );
}

function auditUpdate(req, tenantId, action, description, metadata = {}) {
  return audit(
    req.tenantUser,
    tenantId,
    req.tenantSlug,
    action,
    description,
    {
      event_type: EventType.UPDATE,
      entity: metadata.entity || null,
      metadata
    },
    req.originalUrl,
    'Qualitaetsradar'
  );
}

module.exports = {
  auditView,
  auditError,
  auditCreate,
  auditUpdate
};