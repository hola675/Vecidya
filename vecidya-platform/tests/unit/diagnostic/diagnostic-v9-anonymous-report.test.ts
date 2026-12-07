import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { DiagnosticV9AnonymousReport } from "../../../app/components/diagnostic-flow/diagnostic-v9-anonymous-report";
import { V9_DIGITAL_DIMENSIONS } from "../../../app/features/diagnostic/v9/scoring-contract";
import { projectVerifiedDiagnosticV9AnonymousReportV1 } from "../../../app/features/diagnostic/v9/anonymous-report";
import { projectVerifiedDiagnosticV9RecommendationsV1 } from "../../../app/features/diagnostic/v9/recommendations";
import { DIAGNOSTIC_V9_ATTESTATION_TTL_MS, DIAGNOSTIC_V9_ATTESTATION_VERSION, DIAGNOSTIC_V9_RESULT_VERSION } from "../../../app/features/diagnostic/v9/attestation-contract";
import { canonicalizeDiagnosticJson } from "../../../app/features/diagnostic/v9/attestation-json";
import { parseDiagnosticV9FinalResult, type DiagnosticV9FinalResultEnvelope } from "../../../app/features/diagnostic/v9/final-result";
import { verifyDiagnosticV9FinalResultEnvelope, type VerifiedDiagnosticV9FinalResultEnvelope } from "../../../app/features/diagnostic/v9/attestation-verify";

const issuedAt = "2030-03-17T17:46:40.000Z";
const issuedAtMs = Date.parse(issuedAt);
const runId = "report-test-run";
const baseDimension = (id: string) => ({
  id,
  label: id,
  applicability: "insufficient_context",
  applicabilityReason: "not_observed",
  applicabilityContext: [],
  score: null,
  confidence: { level: "low", direct: 0, supporting: 0, contextual: 0, uncertain: 0, independent: 0, strength: 0, contradictory: false, penalties: [] },
  evidence: [],
  explainability: { basis: "direct", direct: [], supporting: [], strengths: [], weaknesses: [], missing: [], dependencies: [], constraints: [], uncertainty: [], contradictions: [], gaps: [] },
});

function base64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64Url(bytes: Uint8Array): string {
  return base64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function envelope(
  overallScore: number | null = null,
  mutate?: (result: DiagnosticV9FinalResultEnvelope["result"]) => void,
): Promise<VerifiedDiagnosticV9FinalResultEnvelope> {
  const dimensions = V9_DIGITAL_DIMENSIONS.map(({ id }) => {
    const dimension = baseDimension(id);
    if (id === "clarity_positioning") {
      dimension.applicability = "applicable";
      dimension.applicabilityReason = "observed_dimension_evidence";
      dimension.score = 84;
      dimension.confidence = { ...dimension.confidence, level: "high", direct: 2, independent: 2, strength: 2 };
      dimension.evidence = [{ questionId: "q1", questionVersion: 1, migrationIdentity: "signal-1", dimension: id, observationId: "obs-1", directness: "direct", state: "established", kind: "established", contribution: 1, answer: ["RAW_ANSWER_SHOULD_NOT_ESCAPE"] }];
    }
    if (id === "digital_foundation") {
      dimension.applicability = "applicable";
      dimension.applicabilityReason = "observed_dimension_evidence";
      dimension.score = 42;
      dimension.evidence = [
        { questionId: "q2", questionVersion: 1, migrationIdentity: "signal-2", dimension: id, observationId: "obs-2", directness: "direct", state: "partial", kind: "partial", contribution: 0.5, answer: ["ANOTHER_RAW_ANSWER"] },
        { questionId: "q3", questionVersion: 1, migrationIdentity: "signal-3", dimension: id, observationId: "obs-3", directness: "supporting", state: "uncertainty", kind: "uncertainty", contribution: null, answer: ["UNCERTAIN_PRIVATE_VALUE"] },
      ];
      dimension.confidence = { ...dimension.confidence, level: "medium", direct: 1, supporting: 1, uncertain: 1, independent: 1 };
    }
    if (id === "relationship_recurrence") {
      dimension.applicability = "not_applicable";
      dimension.applicabilityReason = "no_historical_recurrence";
      dimension.score = null;
    }
    return dimension;
  });
  const result = {
    resultVersion: DIAGNOSTIC_V9_RESULT_VERSION,
    completedAt: issuedAt,
    core: {
      identity: { scoringVersion: "diag-v9-scoring-v1" },
      interactionCount: 24,
      context: {
        entity: { status: "resolved", value: "business" },
        businessModel: { status: "resolved", value: "services" },
        nicheGroup: { status: "resolved", value: "health_wellness" },
        operationalStatus: { status: "resolved", value: "operating" },
      },
      terminalReason: "complete",
      applicableDimensions: ["clarity_positioning", "digital_foundation"],
      insufficientContextDimensions: [],
      unresolvedApplicableDimensions: ["digital_foundation"],
      dimensions,
      overall: { identity: "diag-v9-overall-index-v1", rawScore: overallScore, displayScore: overallScore, scoredDimensions: overallScore === null ? [] : ["clarity_positioning"], applicableDimensions: ["clarity_positioning", "digital_foundation"], excluded: [], assessed: overallScore === null ? 1 : 2, applicable: 2, coverage: overallScore === null ? 0.5 : 1, sufficient: overallScore !== null },
      extensionConsent: "not_offered",
      extensionInteractions: 0,
    },
  } as unknown as DiagnosticV9FinalResultEnvelope["result"];
  mutate?.(result);
  const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  const publicKey = base64(new Uint8Array(await crypto.subtle.exportKey("spki", pair.publicKey)));
  const expiresAt = new Date(issuedAtMs + DIAGNOSTIC_V9_ATTESTATION_TTL_MS).toISOString();
  const resultDigest = base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonicalizeDiagnosticJson(result)))));
  const claims = {
    attestationVersion: DIAGNOSTIC_V9_ATTESTATION_VERSION,
    attestationId: "00000000-0000-4000-8000-000000000001",
    runId,
    resultDigest,
    digestAlgorithm: "SHA-256",
    signatureAlgorithm: "Ed25519",
    keyId: "f05-test-key",
    issuedAt,
    expiresAt,
  } as const;
  const message = new TextEncoder().encode(`vecidya:diagnostic-attestation:v2\n${canonicalizeDiagnosticJson(claims)}`);
  const signature = base64Url(new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, pair.privateKey, message)));
  const input = { storageVersion: 2, runId, result, attestation: { ...claims, signature } } as unknown as DiagnosticV9FinalResultEnvelope;
  const parsed = parseDiagnosticV9FinalResult(JSON.stringify(input), issuedAtMs + 1, runId);
  assert.equal(parsed.status, "found");
  if (parsed.status !== "found") throw new Error("Signed test envelope failed its storage schema.");
  const verification = await verifyDiagnosticV9FinalResultEnvelope({
    envelope: parsed.envelope,
    expectedRunId: runId,
    publicKeys: { [claims.keyId]: publicKey },
    now: issuedAtMs + 1,
  });
  assert.equal(verification.ok, true, "test fixture must be genuinely signed and verified");
  if (!verification.ok) throw new Error("Signed test envelope failed cryptographic verification.");
  return verification.envelope;
}

test("F05-01 report is deterministic, versioned and localized from a cryptographically verified result", async () => {
  const result = await envelope();
  const es = projectVerifiedDiagnosticV9AnonymousReportV1(result, "es");
  const en = projectVerifiedDiagnosticV9AnonymousReportV1(result, "en");
  assert.equal(es.version, "diagnostic-v9-anonymous-report-v1");
  assert.deepEqual(es, projectVerifiedDiagnosticV9AnonymousReportV1(result, "es"));
  assert.equal(es.context[0]?.value, "Negocio");
  assert.equal(es.context[2]?.value, "Salud y bienestar");
  assert.equal(en.context[2]?.value, "Health and wellness");
  assert.notEqual(es.overall.summary, en.overall.summary);
  assert.equal(es.dimensions.length, V9_DIGITAL_DIMENSIONS.length);
  assert.equal(es.source.resultDigest, result.attestation.resultDigest);
  assert.equal(es.source.attestationId, result.attestation.attestationId);
});

test("F05-01 abstains when the canonical overall index is withheld and never fills an area with zero", async () => {
  const report = projectVerifiedDiagnosticV9AnonymousReportV1(await envelope(null), "es");
  assert.equal(report.overall.displayScore, null);
  assert.equal(report.overall.sufficient, false);
  assert.match(report.overall.summary, /no se muestra un índice general/i);
  assert.equal(report.dimensions.find((dimension) => dimension.id === "relationship_recurrence")?.score, null);
  assert.match(report.dimensions.find((dimension) => dimension.id === "relationship_recurrence")!.applicability, /No aplica/);
});

test("F05-01 strengths and attention summaries require evidence states and omit individual answers", async () => {
  const report = projectVerifiedDiagnosticV9AnonymousReportV1(await envelope(73), "en");
  assert.deepEqual(report.strengths.map((item) => item.dimensionId), ["clarity_positioning"]);
  assert.deepEqual(report.attentionAreas.map((item) => item.dimensionId), ["digital_foundation"]);
  assert.equal(report.attentionAreas[0]?.signals.length, 2);
  assert.equal(report.recommendations.rulesetVersion, "diagnostic-v9-recommendations-v1");
  assert.equal(report.recommendations.items.length, 1, "only a dimension with applicable, direct and scored evidence receives an improvement action");
  assert.equal(report.recommendations.items[0]?.sourceDimensionId, "digital_foundation");
  assert.equal(report.recommendations.items[0]?.priority, "improve");
  assert.deepEqual(report.recommendations.items[0]?.sourceEvidenceStates, ["partial"]);
  assert.equal(report.recommendations.items[0]?.estimateBasis, "versioned_rule_catalog");
  const serialized = JSON.stringify(report);
  assert.ok(!serialized.includes("RAW_ANSWER_SHOULD_NOT_ESCAPE"));
  assert.ok(!serialized.includes("ANOTHER_RAW_ANSWER"));
  assert.ok(!serialized.includes("UNCERTAIN_PRIVATE_VALUE"));
  assert.ok(!("evidence" in report));
  assert.ok(!("answers" in report));
  assert.ok(!("session" in report));
});

test("F06-01 abstains from improvement actions without direct scored evidence", async () => {
  const result = await envelope(null, (canonicalResult) => {
    const dimensions = canonicalResult.core.dimensions as unknown as Array<{ id: string; score: number | null; evidence: unknown[]; confidence: { level: string; direct: number } }>;
    const lowEvidence = dimensions.find((dimension) => dimension.id === "digital_foundation")!;
    lowEvidence.score = null;
    lowEvidence.evidence = [];
    lowEvidence.confidence = { ...lowEvidence.confidence, level: "low", direct: 0 };
  });
  assert.equal(projectVerifiedDiagnosticV9AnonymousReportV1(result, "es").recommendations.items.length, 0);

  const uncertainResult = await envelope(73, (canonicalResult) => {
    const uncertainDimensions = canonicalResult.core.dimensions as unknown as Array<{ id: string; confidence: { level: string } }>;
    const uncertain = uncertainDimensions.find((dimension) => dimension.id === "digital_foundation")!;
    uncertain.confidence = { ...uncertain.confidence, level: "low" };
  });
  const cautiousRecommendation = projectVerifiedDiagnosticV9AnonymousReportV1(uncertainResult, "en").recommendations.items.find((item) => item.sourceDimensionId === "digital_foundation");
  assert.equal(cautiousRecommendation?.priority, "verify_first", "low-confidence evidence can only trigger validation, not an improvement action");
});

test("F06-01 versioned rules cover all eight dimensions without changing diagnostic scores", async () => {
  const result = await envelope(73, (canonicalResult) => {
    const dimensions = canonicalResult.core.dimensions as unknown as Array<{
      id: string;
      applicability: string;
      score: number | null;
      evidence: unknown[];
      confidence: { level: string; direct: number; supporting: number; uncertain: number; contradictory: boolean };
    }>;
    for (const dimension of dimensions) {
      dimension.applicability = "applicable";
      dimension.score = 55;
      dimension.confidence = { level: "high", direct: 1, supporting: 0, uncertain: 0, contradictory: false };
      dimension.evidence = [{ questionId: "private-question", directness: "direct", state: "missing", answer: ["PRIVATE_RESPONSE_SENTINEL"] }];
    }
  });
  const scoreBefore = result.result.core.overall.displayScore;
  const es = projectVerifiedDiagnosticV9RecommendationsV1(result, "es");
  const en = projectVerifiedDiagnosticV9RecommendationsV1(result, "en");
  assert.equal(es.rulesetVersion, "diagnostic-v9-recommendations-v1");
  assert.deepEqual(es.items.map((item) => item.sourceDimensionId), V9_DIGITAL_DIMENSIONS.map(({ id }) => id));
  assert.ok(es.items.every((item) => item.priority === "address" && item.sourceEvidenceStates.includes("missing")));
  assert.ok(es.items.every((item) => item.action.length > 0 && item.goal.length > 0 && item.estimateBasis === "versioned_rule_catalog"));
  assert.equal(en.items[0]?.title, "Clarify the offer");
  assert.equal(JSON.stringify(es).includes("PRIVATE_RESPONSE_SENTINEL"), false);
  assert.equal(result.result.core.overall.displayScore, scoreBefore, "recommendations do not alter scoring output");
});

test("F05-01 report component renders the useful summary and locale control from the verified envelope", async () => {
  const markup = renderToStaticMarkup(createElement(DiagnosticV9AnonymousReport, {
    envelope: await envelope(73),
    recommendationResources: {
      "diagnostic-v9-recommendations-v1:digital_foundation:improve": [{
        kind: "learn", id: "como-empezar-a-digitalizar-un-negocio-desde-cero",
        title: "Quiero llevar mi negocio a internet: ¿por dónde empiezo?",
        excerpt: "Una ruta práctica para dar tus primeros pasos digitales sin gastar por impulso.",
        href: "/aprende/como-empezar-a-digitalizar-un-negocio-desde-cero", language: "es",
      }],
    },
  }));
  assert.match(markup, /Informe de diagnóstico digital/);
  assert.match(markup, /Salud y bienestar/);
  assert.match(markup, /<strong>73<\/strong> \/ 100/);
  assert.match(markup, /Acciones prácticas basadas en evidencia/);
  assert.match(markup, /Desde un móvil/);
  assert.match(markup, /Idioma del informe/);
  assert.match(markup, /Español/);
  assert.match(markup, /English/);
  assert.match(markup, /autodeclarada/);
  assert.match(markup, /Recursos públicos opcionales/);
  assert.match(markup, /href="\/aprende\/como-empezar-a-digitalizar-un-negocio-desde-cero"/);
  assert.ok(!markup.includes("RAW_ANSWER_SHOULD_NOT_ESCAPE"));
});
