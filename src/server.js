const http = require("node:http");

const app = require("./app");
const env = require("./config/env");

const server = http.createServer(app);

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);

  server.close((error) => {
    if (error) {
      console.error("Error during server shutdown", error);
      process.exit(1);
    }

    console.log("HTTP server closed.");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forcing shutdown after timeout.");
    process.exit(1);
  }, 10000).unref();
};

server.listen(env.port, () => {
  console.log(`${env.appName} listening on port ${env.port} (${env.nodeEnv})`);
});

server.on("error", (error) => {
  console.error("Server failed to start", error);
  process.exit(1);
});

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

module.exports = server;
