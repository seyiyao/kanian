/**
 * Überprüft, ob ein Benutzer bestimmte Berechtigungen besitzt.
 * Unterstützt Strings und Arrays.
 */
function hasPermission(user, permission) {

  if (!user || !permission) return false;

  const perms = user.permissions || [];

  if (perms.includes('ALL') || perms.includes('ALL_MODULES')) {
    return true;
  }

  if (Array.isArray(permission)) {
    return permission.some(p => perms.includes(p));
  }

  return perms.includes(permission);

}

module.exports = { hasPermission };