#!/usr/bin/env node
/**
 * Node.js Quickstart for all 6 schmidt_gmp B2B Compliance, Pharma QA & GEO Apify Actors.
 * Uses built-in Node 18+ fetch (zero dependencies).
 *
 * Usage:
 *   export APIFY_TOKEN="apify_api_..."
 *   node examples/nodejs/run_compliance_suite.mjs --actor swiss
 *   node examples/nodejs/run_compliance_suite.mjs --actor fda-import
 *   node examples/nodejs/run_compliance_suite.mjs --actor gmp
 *   node examples/nodejs/run_compliance_suite.mjs --actor all --dry-run
 */

const ACTOR_SPECS = {
  swiss: {
    actorId: 'schmidt_gmp~swiss-kyb-compliance-verifier',
    storeUrl: 'https://apify.com/schmidt_gmp/swiss-kyb-compliance-verifier',
    payload: {
      companies: [
        {
          referenceId: 'VEND-1001',
          uid: 'CHE-102.909.703',
          vatNumber: 'CHE-102.909.703 MWST',
          name: 'Schweizerische Bundesbahnen SBB',
        },
        {
          referenceId: 'VEND-1002',
          name: 'Migros-Genossenschafts-Bund',
        },
      ],
      checkMwStVat: true,
      checkSecoSanctions: true,
      checkShabAndFinma: true,
      enrichGleifLei: true,
      fuzzyMatchThreshold: 86,
      rateLimitPerMinute: 18,
      mode: 'live',
    },
  },
  fda: {
    actorId: 'schmidt_gmp~fda-medtech-compliance-verifier',
    storeUrl: 'https://apify.com/schmidt_gmp/fda-medtech-compliance-verifier',
    payload: {
      queries: ['Medtronic', 'Pfizer'],
      queryType: 'auto',
      includeRecalls: true,
      include510kAndRegistration: true,
      includeGudid: true,
      includeNdcAndAdverseEvents: true,
      maxRecordsPerSource: 5,
    },
  },
  global: {
    actorId: 'schmidt_gmp~global-sanctions-sec-kyb-screener',
    storeUrl: 'https://apify.com/schmidt_gmp/global-sanctions-sec-kyb-screener',
    payload: {
      entities: [
        {
          companyName: 'Apple Inc.',
          entityType: 'Organization',
          countryCode: 'US',
          ticker: 'AAPL',
          cik: '0000320193',
          lei: 'HWUPKR0MPOU8FGXBT394',
        },
        {
          companyName: 'Nokia Oyj',
          entityType: 'Organization',
          countryCode: 'FI',
          ticker: 'NOK',
          lei: '549300A0JPRWG1KI7U06',
          vatNumber: 'FI01120389',
        },
      ],
      sanctionsFuzzyThreshold: 88,
      enableSecEdgar: true,
      enableSanctions: true,
      enableGleifLei: true,
      enableEuViesVat: true,
      secUserAgent: 'GlobalCorporateKYBScreener/1.0 (compliance-ops@apify-kyb-screener.io)',
    },
  },
  geo: {
    actorId: 'schmidt_gmp~ai-search-geo-website-auditor',
    storeUrl: 'https://apify.com/schmidt_gmp/ai-search-geo-website-auditor',
    payload: {
      domains: ['stripe.com', 'cloudflare.com'],
      urlsText: '',
      maxConcurrency: 25,
      requestTimeoutSecs: 8,
      checkWellKnownAgents: true,
      checkDnsEmailAuth: true,
      maxDomains: 1000,
    },
  },
  'fda-import': {
    actorId: 'schmidt_gmp~fda-import-alert-customs-screener',
    storeUrl: 'https://apify.com/schmidt_gmp/fda-import-alert-customs-screener',
    payload: {
      suppliers: ['Akron Formulations India Private Limited'],
      country: 'IN',
      productCategory: 'DRUGS',
      importAlertNumbers: [],
      includeOpenFdaEnforcement: true,
      includeGreenList: true,
      fuzzyMatchThreshold: 82,
      maxAlertsToScan: 60,
      maxSurveillanceResults: 25,
    },
  },
  gmp: {
    actorId: 'schmidt_gmp~gmp-api-cdmo-supplier-qualifier',
    storeUrl: 'https://apify.com/schmidt_gmp/gmp-api-cdmo-supplier-qualifier',
    payload: {
      queries: ['Lonza', 'Siegfried'],
      queryMode: 'auto',
      dmfTypes: [],
      includeInactiveDmfs: false,
      maxDmfsPerSupplier: 50,
      maxSuppliersPerSubstance: 3,
    },
  },
};

function parseArgs(argv) {
  let actor = 'all';
  let dryRun = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--actor' && argv[i + 1]) {
      actor = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--dry-run') {
      dryRun = true;
    }
  }
  return { actor, dryRun };
}

async function runActor(key, token, dryRun) {
  const spec = ACTOR_SPECS[key];
  if (!spec) {
    throw new Error(`Unknown actor key "${key}". Use swiss, fda, global, geo, fda-import, gmp, or all.`);
  }
  const endpoint = `https://api.apify.com/v2/acts/${spec.actorId}/run-sync-get-dataset-items`;
  if (dryRun) {
    return {
      actor: key,
      endpoint,
      storeUrl: spec.storeUrl,
      payload: spec.payload,
      dryRun: true,
    };
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(spec.payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Apify API error (${res.status}) for ${spec.actorId}: ${errText}`);
  }

  const items = await res.json();
  return { actor: key, status: res.status, items };
}

async function main() {
  const { actor, dryRun } = parseArgs(process.argv.slice(2));
  const token = (process.env.APIFY_TOKEN || '').trim();
  if (!dryRun && !token) {
    console.error('Error: set APIFY_TOKEN environment variable (or pass --dry-run).');
    process.exit(1);
  }

  const keys = actor === 'all' ? Object.keys(ACTOR_SPECS) : [actor];
  const outputs = [];
  for (const key of keys) {
    outputs.push(await runActor(key, token, dryRun));
  }
  console.log(JSON.stringify(outputs, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
