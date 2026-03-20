'use strict';

const path = require('path');
const dotenv = require('dotenv');

const ENV = process.env.NODE_ENV || 'development';

let envFile = '.env';

if (ENV === 'production') {
  envFile = '.env.prod';
} else {
  envFile = '.env.dev';
}

const result = dotenv.config({
  path: path.resolve(process.cwd(), envFile)
});

if (result.error) {
  console.warn(`⚠️ ENV Datei nicht gefunden: ${envFile}`);
} else {
  console.log(`🔐 ENV geladen: ${envFile}`);
}