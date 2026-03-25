const path = require("path");
const {
  BUYER_RECIPIENT_ID,
  SELLER_RECIPIENT_ID,
  FIELD_SPECS,
} = require("./docusign-field-config");
const {
  encodePdf,
  fetchJson,
  getAccessToken,
  getAccountContext,
  loadEnv,
  loadValues,
  parseCliArgs,
} = require("./docusign-common");

function applyFieldValue(tab, spec, values) {
  const value = values[spec.label];
  if (value == null || value === "") {
    return tab;
  }

  return {
    ...tab,
    value: String(value),
    locked: spec.lockedWhenPrefilled === false ? "false" : "true",
  };
}

function buildTab(spec, values) {
  const common = {
    anchorString: spec.anchor,
    anchorUnits: "pixels",
    anchorXOffset: String(spec.x ?? 0),
    anchorYOffset: String(spec.y ?? 0),
    anchorIgnoreIfNotPresent: "false",
    tabLabel: spec.label,
    required: spec.required ? "true" : "false",
    documentId: "1",
  };

  if (spec.type === "signHere") {
    return {
      ...common,
      scaleValue: "1",
    };
  }

  if (spec.type === "dateSigned") {
    return {
      ...common,
      width: "90",
      font: "helvetica",
      fontSize: "Size10",
    };
  }

  return applyFieldValue(
    {
      ...common,
      width: String(spec.width ?? 220),
      height: String(spec.height ?? 18),
      font: "helvetica",
      fontSize: "Size10",
    },
    spec,
    values
  );
}

function buildTabs(values) {
  const tabs = {
    buyer: {
      textTabs: [],
      signHereTabs: [],
      dateSignedTabs: [],
    },
    seller: {
      textTabs: [],
      signHereTabs: [],
      dateSignedTabs: [],
    },
  };

  for (const spec of FIELD_SPECS) {
    const recipientTabs = tabs[spec.recipient];
    const tab = buildTab(spec, values);

    if (spec.type === "signHere") {
      recipientTabs.signHereTabs.push(tab);
      continue;
    }

    if (spec.type === "dateSigned") {
      recipientTabs.dateSignedTabs.push(tab);
      continue;
    }

    recipientTabs.textTabs.push(tab);
  }

  return tabs;
}

function buildEnvelope({ env, pdfPath, values, draft }) {
  const tabs = buildTabs(values);

  return {
    emailSubject: env.emailSubject,
    emailBlurb: env.emailBlurb,
    status: draft ? "created" : env.envelopeStatus,
    documents: [
      {
        documentBase64: encodePdf(pdfPath),
        name: path.basename(pdfPath),
        fileExtension: "pdf",
        documentId: "1",
      },
    ],
    recipients: {
      signers: [
        {
          recipientId: BUYER_RECIPIENT_ID,
          routingOrder: "1",
          name: env.buyerName,
          email: env.buyerEmail,
          tabs: tabs.buyer,
        },
        {
          recipientId: SELLER_RECIPIENT_ID,
          routingOrder: "2",
          name: env.sellerName,
          email: env.sellerEmail,
          tabs: tabs.seller,
        },
      ],
    },
  };
}

async function main() {
  const env = loadEnv();
  const cli = parseCliArgs(process.argv);
  const pdfPath = cli.pdfPath || env.defaultPdfPath;

  if (!pdfPath) {
    throw new Error("Pass a PDF path or set DS_PDF_PATH.");
  }

  const values = loadValues(cli.valuesPath);
  const accessToken = await getAccessToken(env);
  const account = await getAccountContext(env, accessToken);
  const envelopeDefinition = buildEnvelope({
    env,
    pdfPath,
    values,
    draft: cli.draft,
  });

  const result = await fetchJson(
    `${account.baseUri}/restapi/v2.1/accounts/${account.accountId}/envelopes`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(envelopeDefinition),
    }
  );

  console.log(
    JSON.stringify(
      {
        envelopeId: result.envelopeId,
        status: result.status,
        pdfPath,
        valuesPath: cli.valuesPath || null,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error.message);
  if (error.body) {
    console.error(JSON.stringify(error.body, null, 2));
  }
  process.exit(1);
});
