module.exports = async (req, res, next) => {

    try {
  
      const user = req.tenantUser;
  
      if (!user) return next();
  
      if (user?.begehungen?.role === 'qmb') {
  
        const { rows } = await req.pgClient.query(`
          SELECT COUNT(*)::int AS count
          FROM frage_issues
          WHERE assigned_to = $1
            AND status = 'open'
        `, [user.id]);
  
        res.locals.issueCount = rows[0].count;
  
      } else {
        res.locals.issueCount = 0;
      }
  
      next();
  
    } catch (err) {
  
      console.error('[ISSUE COUNT ERROR]', err.message);
      res.locals.issueCount = 0;
      next();
  
    }
  
  };