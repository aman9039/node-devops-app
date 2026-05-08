const dotenv = require("dotenv");

dotenv.config();

const normalizePort = (value, fallback) => {
  const port = Number.parseInt(value, 10);

  if (Number.isNaN(port) || port <= 0) {
    return fallback;
  }

  return port;
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: normalizePort(process.env.PORT, 3000),
  appName: process.env.APP_NAME || "node-devops-app",
  corsOrigin: process.env.CORS_ORIGIN || "*"
};

module.exports = env;
