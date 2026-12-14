import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const EXPECTED_ACTORS = [
  'schmidt_gmp/swiss-kyb-compliance-verifier',
  'schmidt_gmp/fda-medtech-compliance-verifier',
  'schmidt_gmp/global-sanctions-sec-kyb-screener',
  'schmidt_gmp/ai-search-geo-website-auditor',
  'schmidt_gmp/fda-import-alert-customs-screener',
  'schmidt_gmp/gmp-api-cdmo-supplier-qualifier',
];

// 1. Validate n8n workflows
const workflowDir = path.join(rootDir, 'workflows/n8n');
const workflowFiles = fs.readdirSync(workflowDir).filter((f) => f.endsWith('.json')).sort();
assert.equal(workflowFiles.length, 6, 'Expected 6 n8n workflow templates');

for (const file of workflowFiles) {
  const wf = JSON.parse(fs.readFileSync(path.join(workflowDir, file), 'utf8'));
  assert.ok(typeof wf.name === 'string' && wf.name.length > 5, `${file}: missing workflow name`);
  assert.ok(Array.isArray(wf.nodes) && wf.nodes.length >= 6, `${file}: expected nodes array`);
  assert.ok(wf.connections && typeof wf.connections === 'object', `${file}: missing connections`);
  assert.equal(wf.settings?.executionOrder, 'v1', `${file}: executionOrder must be v1`);

  const nodeNames = new Set(wf.nodes.map((n) => n.name));
  for (const [sourceName, portMap] of Object.entries(wf.connections)) {
    assert.ok(nodeNames.has(sourceName), `${file}: connection source "${sourceName}" not in nodes`);
    for (const outputs of portMap.main || []) {
      for (const edge of outputs) {
        assert.ok(nodeNames.has(edge.node), `${file}: connection target "${edge.node}" not in nodes`);
      }
    }
  }

  const httpNodes = wf.nodes.filter((n) => n.type === 'n8n-nodes-base.httpRequest');
  assert.equal(httpNodes.length, 1, `${file}: expected 1 HTTP Request node`);
  assert.equal(httpNodes[0].typeVersion, 4.2, `${file}: httpRequest must be typeVersion 4.2`);
  assert.ok(
    httpNodes[0].parameters.url.startsWith('https://api.apify.com/v2/acts/schmidt_gmp~'),
    `${file}: HTTP Request URL must target schmidt_gmp~*`
  );
}

// 2. Validate MCP configurations
const mcpFiles = [
  'claude_desktop_config.json',
  'cursor-mcp.json',
  'windsurf-mcp_config.json',
  'streamable-http-mcp.json',
];
for (const file of mcpFiles) {
  const cfg = JSON.parse(fs.readFileSync(path.join(rootDir, 'mcp', file), 'utf8'));
  const srv = cfg.mcpServers?.['apify-b2b-compliance-geo'];
  assert.ok(srv, `${file}: missing mcpServers.apify-b2b-compliance-geo`);
  const serialized = JSON.stringify(srv);
  for (const actorSlug of EXPECTED_ACTORS) {
    assert.ok(serialized.includes(actorSlug), `${file}: missing actor ${actorSlug}`);
  }
  if (file !== 'streamable-http-mcp.json') {
    assert.equal(srv.command, 'npx');
    assert.ok(srv.args.includes('@apify/actors-mcp-server'), `${file}: must reference @apify/actors-mcp-server`);
  } else {
    assert.ok(srv.url.startsWith('https://mcp.apify.com'), `${file}: must use hosted mcp.apify.com URL`);
  }
}

// 3. Validate Python & Node.js quickstarts via --dry-run
const pyOut = JSON.parse(
  execFileSync('python3', [path.join(rootDir, 'examples/python/run_compliance_suite.py'), '--actor', 'all', '--dry-run'], {
    encoding: 'utf8',
  })
);
assert.equal(pyOut.length, 6, 'Python quickstart must configure all 6 actors');

const jsOut = JSON.parse(
  execFileSync(process.execPath, [path.join(rootDir, 'examples/nodejs/run_compliance_suite.mjs'), '--actor', 'all', '--dry-run'], {
    encoding: 'utf8',
  })
);
assert.equal(jsOut.length, 6, 'Node.js quickstart must configure all 6 actors');

console.log('All b2b-compliance-mcp-n8n-workflows validations passed (6 n8n JSONs, 4 MCP configs for 6 Actors, Python & Node.js quickstarts).');
