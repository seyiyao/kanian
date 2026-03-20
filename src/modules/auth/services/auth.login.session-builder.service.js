'use strict';

const { loadPermissions } = require('./auth.permission.service');
const { resolveTargetRole } = require('./auth.role.service');
const { buildTenantSession } = require('./auth.session.service');
const { loadExpertThemes } = require('./auth.expert-themes.service');

async function buildLoginSession(client, user, slug) {

  let permissions = [];

  if (user.system_role === 'admin') {

    permissions = ['ALL'];

  } else {

    try {
      permissions = await loadPermissions(client, user.id);
    } catch (e) {
      console.error('permissions error', e);
    }

  }

  let targetRole;

  try {

    targetRole =
      await resolveTargetRole(
        user.role_id,
        client,
        user.id
      );

  } catch (e) {

    console.error('role error', e);

  }

  /* --------------------------------------------------
     Expert Themes laden
  -------------------------------------------------- */

  let expertThemes = [];

  if (targetRole === 'expert') {

    try {

      const rows =
        await loadExpertThemes(client, user.id);

      /* NORMALISIERUNG */

      expertThemes = (rows || [])
        .map(r => {

          if (!r) return null;

          if (typeof r === 'string') return r;

          if (typeof r === 'object' && r.theme)
            return r.theme;

          return null;

        })
        .filter(Boolean);

    } catch (e) {

      console.error('expert themes error', e);

    }

  }

  /* Session-User bekommt Themes */

  user.expertThemes = expertThemes;

  return buildTenantSession({
    user,
    slug,
    permissions,
    targetRole
  });

}

module.exports = {
  buildLoginSession
};