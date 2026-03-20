// material.service.js
module.exports = {
  async getAllMaterials(req) {
    const result = await req.pgClient.query('SELECT * FROM asset_catalog');
    return result.rows;
  }
};
