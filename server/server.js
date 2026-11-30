const dns=require('dns');
dns.setServers(['8.8.8.8','8.8.4.4']);

require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { startJobs } = require('./src/jobs/cron');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  startJobs();
  app.listen(PORT, () => console.log(`PlaceMate API running on port ${PORT}`));
});
