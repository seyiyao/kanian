const Team = require('@tenant/models/team.model');
const exportService = require('@tenant/services/exportService');

exports.generateMdkReport = async (req, res) => {
  try {
    const { pgClient, tenant_id } = req;
    const teamFilter = req.query.team || null;

    // 🔍 Alle Teams laden
    const allTeams = await Team.getAllByTenant(pgClient, tenant_id);

    let validTeam = null;
    if (teamFilter) {
      // 🔧 Sowohl ID als auch Name vergleichen
      validTeam = allTeams.find(
        t =>
          t.id === teamFilter ||
          t.name.toLowerCase() === teamFilter.toLowerCase()
      );

      if (!validTeam) {
        return res.status(400).send(`❌ Ungültiges Team: ${teamFilter}`);
      }
    }

    // 🧱 Haupt-Query: nach Team-ID filtern, falls gesetzt
    const query = validTeam
      ? `
        SELECT t.*, tm.name AS team_name
        FROM tickets t
        LEFT JOIN teams tm ON t.assignee_team_id = tm.id
        WHERE t.tenant_id = $1
          AND t.assignee_team_id = $2
        ORDER BY t.created_at DESC
      `
      : `
        SELECT t.*, tm.name AS team_name
        FROM tickets t
        LEFT JOIN teams tm ON t.assignee_team_id = tm.id
        WHERE t.tenant_id = $1
        ORDER BY t.created_at DESC
      `;

    const params = validTeam ? [tenant_id, validTeam.id] : [tenant_id];
    const data = await pgClient.query(query, params);

    if (data.rowCount === 0) {
      return res
        .status(404)
        .send(
          `Keine Tickets gefunden${
            validTeam ? ' für Team ' + validTeam.name : ''
          }.`
        );
    }

    // 📦 PDF erzeugen
    const file = await exportService.exportListToPdf(
      data.rows,
      'mdk-report.pdf',
      validTeam ? `MDK-QM Report (${validTeam.name})` : 'MDK-QM Report'
    );

    res.download(file, 'mdk-report.pdf');
  } catch (err) {
    console.error('💥 Fehler im MDK-Report:', err);
    res.status(500).send('Fehler beim Generieren des Reports: ' + err.message);
  }
};
