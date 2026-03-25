const fs = require("fs");
const path = require("path");
const {
  getAccessToken,
  getAccountContext,
  loadEnv,
  parseCliArgs,
} = require("./docusign-common");

async function main() {
  const env = loadEnv();
  const cli = parseCliArgs(process.argv);
  const envelopeId = cli.envelopeId || cli.pdfPath;

  if (!envelopeId) {
    throw new Error("Pass --envelope <ENVELOPE_ID>.");
  }

  const accessToken = await getAccessToken(env);
  const account = await getAccountContext(env, accessToken);
  const outputPath =
    cli.outputPath || path.resolve(`./signed-${envelopeId}.pdf`);

  const response = await fetch(
    `${account.baseUri}/restapi/v2.1/accounts/${account.accountId}/envelopes/${envelopeId}/documents/combined`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/pdf",
      },
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Download failed: ${response.status} ${response.statusText}\n${text}`
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  fs.writeFileSync(outputPath, Buffer.from(arrayBuffer));
  console.log(outputPath);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
