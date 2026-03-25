const { buildConsentUrl, loadEnv } = require("./docusign-common");

function main() {
  const env = loadEnv();
  console.log(buildConsentUrl(env));
}

main();
