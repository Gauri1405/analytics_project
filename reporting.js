const express = require('express');
const { Pool } = require('pg');
const app = express();
const pool = new Pool();

app.get('/stats', async (req, res) => {
  const { site_id, date } = req.query;

  const client = await pool.connect();
  const result = await client.query(
    `SELECT path, COUNT(*) as views
    FROM events
    WHERE site_id = $1 AND timestamp::date = $2
    GROUP BY path ORDER BY views DESC LIMIT 5`,
    [site_id, date]
  );

  const topPaths = result.rows.map(row => ({ path: row.path, views: row.views }));

  const uniqueUsers = await client.query(
    `SELECT COUNT(DISTINCT user_id) FROM events WHERE site_id = $1 AND timestamp::date = $2`,
    [site_id, date]
  );

  const totalViews = await client.query(
    `SELECT COUNT(*) FROM events WHERE site_id = $1 AND timestamp::date = $2`,
    [site_id, date]
  );

  res.json({
    site_id,
    date,
    total_views: totalViews.rows[0].count,
    unique_users: uniqueUsers.rows[0].count,
    top_paths: topPaths,
  });

  client.release();
});

app.listen(3001, () => console.log('Reporting API running on port 3001'));
