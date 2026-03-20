const mapping = require('../../config/role-mapping');

exports.resolveTargetRole = (roleName) => {
  if (!roleName || typeof roleName !== 'string') {
    return 'employee';
  }

  if (mapping.qm.includes(roleName)) return 'qm';
  if (mapping.expert.includes(roleName)) return 'expert';
  if (mapping.management.includes(roleName)) return 'management';
  if (mapping.lead.includes(roleName)) return 'lead';
  if (mapping.employee.includes(roleName)) return 'employee';

  return 'employee';
};
