// 📁 src/core/admin/setup-token/utils/network.util.js

/**
 * Prüft, ob eine IP-Adresse intern (LAN/Loopback) ist.
 */
function isInternalIP(ip) {
  const internalRanges = ['192.168.', '10.', '172.16.', '127.', '::1'];

  // Falls IP durch Reverse Proxy o. ä. mit "::ffff:" kommt
  const normalizedIP = ip?.replace('::ffff:', '') || '';
  return internalRanges.some(prefix => normalizedIP.startsWith(prefix));
}

module.exports = { isInternalIP };
