const amqp = require('amqplib/callback_api');
const { Pool } = require('pg');
const pool = new Pool();

amqp.connect('amqp://localhost', (err, conn) => {
  if (err) throw err;
  conn.createChannel((err, channel) => {
    if (err) throw err;
    channel.assertQueue('events', { durable: true });
    channel.consume('events', async (msg) => {
      const event = JSON.parse(msg.content.toString());
      const { site_id, event_type, path, user_id } = event;

      const client = await pool.connect();
      await client.query('INSERT INTO events(site_id, event_type, path, user_id) VALUES($1, $2, $3, $4)', [site_id, event_type, path, user_id]);
      client.release();

      channel.ack(msg);
    });
  });
});
