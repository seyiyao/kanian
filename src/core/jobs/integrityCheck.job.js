'use strict';

const cron = require('node-cron');

const corePool = require('@core/database/corePool');

const {
  runIntegrityCheck
} = require('@core/services/integrityCheck.service');

/* 🟢 Job Registrierung sichtbar machen */

console.log('[IntegrityCheck] job registered (02:00 daily)');

/**
 * Läuft täglich um 02:00
 * Serverzeit
 */

cron.schedule('0 2 * * *', async () => {

  console.log('[IntegrityCheck] running');

  let client;

  try {

    client = await corePool.connect();

    const issues = await runIntegrityCheck(client);

    if (issues.length) {

      console.warn('[IntegrityCheck] issues detected:', issues);

    } else {

      console.log('[IntegrityCheck] ok');

    }

  } catch (err) {

    console.error('[IntegrityCheck] error:', err);

  } finally {

    if (client) {
      client.release();
    }

  }

});