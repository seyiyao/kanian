'use strict';

const fs = require('fs');
const path = require('path');

exports.getArchives = req => {

  const slug = req.session?.tenantUser?.tenantSlug || 'global';

  const archivePath = path.join(
    __dirname,
    '../../../../logs/archive',
    slug
  );

  if (!fs.existsSync(archivePath)) return [];

  return fs
    .readdirSync(archivePath)
    .filter(f => f.endsWith('.zip'))
    .map(f => `/logs/archive/${slug}/${f}`);

};