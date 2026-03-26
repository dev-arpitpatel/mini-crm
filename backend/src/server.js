const http = require("http");
const app = require("./app");
const { env } = require("./config/env");

const server = http.createServer(app);

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Mini CRM API listening on port ${env.PORT}`);
});

