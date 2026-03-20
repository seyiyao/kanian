'use strict';

const cache = require('@utils/cache.util');

module.exports = async function getDashboardCache(key) {
  return cache.get(key);
};
