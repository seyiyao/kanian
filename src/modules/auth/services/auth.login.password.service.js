'use strict';

const bcrypt = require('bcrypt');

async function verifyPassword(password, hash) {

  return bcrypt.compare(password, hash);

}

module.exports = {
  verifyPassword
};