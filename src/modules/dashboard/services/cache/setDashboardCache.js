'use strict';

const cache = require('@utils/cache.util');

module.exports = async function setDashboardCache(
  key,
  payload
) {
  await cache.set(key, payload, 60);
};
