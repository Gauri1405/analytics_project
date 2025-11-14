const express = require('express');
const Joi = require('joi');
const amqp = require('amqplib/callback_api');
const app = express();

app.use(express.json());

const eventSchema = Joi.object({
  site_id: Joi.string().required(),
  event_type: Joi.string().required(),
  path: Joi.string().required(),
  user_id: Joi.string().required(),
  timestamp: Joi.string().isoDate().required(),
});

app.post('/event', (req, res) => {
  const { error } = eventSchema.validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  amqp.connect('amqp://localhost', (err, conn) => {
    if (err) return res.status(500).send('Failed to connect to RabbitMQ');
    conn.createChannel((err, channel) => {
      if (err) return res.status(500).send('Failed to create channel');
      channel.assertQueue('events', { durable: true });
      channel.sendToQueue('events', Buffer.from(JSON.stringify(req.body)));
      res.status(200).send('Event received');
    });
  });
});

app.listen(3000, () => console.log('Server running on port 3000'));
