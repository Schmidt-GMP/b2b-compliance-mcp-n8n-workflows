#!/usr/bin/env python3
"""
Python Quickstart for all 6 schmidt_gmp B2B Compliance, Pharma QA & GEO Apify Actors.
Uses Python standard library (zero required third-party dependencies).

Usage:
  export APIFY_TOKEN="apify_api_..."
  python3 examples/python/run_compliance_suite.py --actor swiss
  python3 examples/python/run_compliance_suite.py --actor fda-import
  python3 examples/python/run_compliance_suite.py --actor gmp
  python3 examples/python/run_compliance_suite.py --actor all --dry-run
"""

import argparse
import json
import os
import sys
import urllib.error
import urllib.request

ACTOR_SPECS = {
    "swiss": {
        "actor_id": "schmidt_gmp~swiss-kyb-compliance-verifier",
        "store_url": "https://apify.com/schmidt_gmp/swiss-kyb-compliance-verifier",
        "payload": {
            "companies": [
                {
                    "referenceId": "VEND-1001",
                    "uid": "CHE-102.909.703",
                    "vatNumber": "CHE-102.909.703 MWST",
                    "name": "Schweizerische Bundesbahnen SBB",
                },
                {
                    "referenceId": "VEND-1002",
                    "name": "Migros-Genossenschafts-Bund",
                },
            ],
            "checkMwStVat": True,
            "checkSecoSanctions": True,
            "checkShabAndFinma": True,
            "enrichGleifLei": True,
            "fuzzyMatchThreshold": 86,
            "rateLimitPerMinute": 18,
            "mode": "live",
        },
    },
    "fda": {
        "actor_id": "schmidt_gmp~fda-medtech-compliance-verifier",
        "store_url": "https://apify.com/schmidt_gmp/fda-medtech-compliance-verifier",
        "payload": {
            "queries": ["Medtronic", "Pfizer"],
            "queryType": "auto",
            "includeRecalls": True,
            "include510kAndRegistration": True,
            "includeGudid": True,
            "includeNdcAndAdverseEvents": True,
            "maxRecordsPerSource": 5,
        },
    },
    "global": {
        "actor_id": "schmidt_gmp~global-sanctions-sec-kyb-screener",
        "store_url": "https://apify.com/schmidt_gmp/global-sanctions-sec-kyb-screener",
        "payload": {
            "entities": [
                {
                    "companyName": "Apple Inc.",
                    "entityType": "Organization",
                    "countryCode": "US",
                    "ticker": "AAPL",
                    "cik": "0000320193",
                    "lei": "HWUPKR0MPOU8FGXBT394",
                },
                {
                    "companyName": "Nokia Oyj",
                    "entityType": "Organization",
                    "countryCode": "FI",
                    "ticker": "NOK",
                    "lei": "549300A0JPRWG1KI7U06",
                    "vatNumber": "FI01120389",
                },
            ],
            "sanctionsFuzzyThreshold": 88,
            "enableSecEdgar": True,
            "enableSanctions": True,
            "enableGleifLei": True,
            "enableEuViesVat": True,
            "secUserAgent": "GlobalCorporateKYBScreener/1.0 (compliance-ops@apify-kyb-screener.io)",
        },
    },
    "geo": {
        "actor_id": "schmidt_gmp~ai-search-geo-website-auditor",
        "store_url": "https://apify.com/schmidt_gmp/ai-search-geo-website-auditor",
        "payload": {
            "domains": ["stripe.com", "cloudflare.com"],
            "urlsText": "",
            "maxConcurrency": 25,
            "requestTimeoutSecs": 8,
            "checkWellKnownAgents": True,
            "checkDnsEmailAuth": True,
            "maxDomains": 1000,
        },
    },
    "fda-import": {
        "actor_id": "schmidt_gmp~fda-import-alert-customs-screener",
        "store_url": "https://apify.com/schmidt_gmp/fda-import-alert-customs-screener",
        "payload": {
            "suppliers": ["Akron Formulations India Private Limited"],
            "country": "IN",
            "productCategory": "DRUGS",
            "importAlertNumbers": [],
            "includeOpenFdaEnforcement": True,
            "includeGreenList": True,
            "fuzzyMatchThreshold": 82,
            "maxAlertsToScan": 60,
            "maxSurveillanceResults": 25,
        },
    },
    "gmp": {
        "actor_id": "schmidt_gmp~gmp-api-cdmo-supplier-qualifier",
        "store_url": "https://apify.com/schmidt_gmp/gmp-api-cdmo-supplier-qualifier",
        "payload": {
            "queries": ["Lonza", "Siegfried"],
            "queryMode": "auto",
            "dmfTypes": [],
            "includeInactiveDmfs": False,
            "maxDmfsPerSupplier": 50,
            "maxSuppliersPerSubstance": 3,
        },
    },
}


def run_actor(key: str, token: str, dry_run: bool = False) -> dict:
    spec = ACTOR_SPECS[key]
    endpoint = f"https://api.apify.com/v2/acts/{spec['actor_id']}/run-sync-get-dataset-items"

    if dry_run:
        return {
            "actor": key,
            "endpoint": endpoint,
            "store_url": spec["store_url"],
            "payload": spec["payload"],
            "dry_run": True,
        }

    req = urllib.request.Request(
        endpoint,
        data=json.dumps(spec["payload"]).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            items = json.loads(resp.read().decode("utf-8"))
            return {"actor": key, "status": resp.status, "items": items}
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Apify API returned HTTP {exc.code} for {spec['actor_id']}: {body}") from exc


def main() -> int:
    parser = argparse.ArgumentParser(description="Run schmidt_gmp B2B Compliance, Pharma QA & GEO Apify Actors")
    parser.add_argument(
        "--actor",
        choices=["swiss", "fda", "global", "geo", "fda-import", "gmp", "all"],
        default="all",
        help="Which Actor workflow to run (default: all)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate and print request URLs and payloads without calling the live Apify API",
    )
    args = parser.parse_args()

    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not args.dry_run and not token:
        print("Error: set APIFY_TOKEN environment variable (or pass --dry-run).", file=sys.stderr)
        return 1

    keys = list(ACTOR_SPECS.keys()) if args.actor == "all" else [args.actor]
    results = [run_actor(k, token, dry_run=args.dry_run) for k in keys]
    print(json.dumps(results, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
