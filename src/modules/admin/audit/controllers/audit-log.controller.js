'use strict';

const auditService = require('../services/audit-log.service');
const metaService = require('../services/audit-meta.service');
const userService = require('../services/audit-user.service');

exports.showAuditLog = (req, res) =>
  auditService.showAuditLog(req, res);

exports.getPaginatedLogs = (req, res) =>
  auditService.getPaginatedLogs(req, res);

exports.exportAuditLogCSV = (req, res) =>
  auditService.exportAuditLogCSV(req, res);

exports.exportAuditLogPDF = (req, res) =>
  auditService.exportAuditLogPDF(req, res);

exports.getAvailableYears = (req, res) =>
  metaService.getAvailableYears(req, res);

exports.getAvailableActions = (req, res) =>
  metaService.getAvailableActions(req, res);

exports.getUserDetails = (req, res) =>
  userService.getUserDetails(req, res);