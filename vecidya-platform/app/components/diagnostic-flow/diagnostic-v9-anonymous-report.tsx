import { useState } from "react";

import type { VerifiedDiagnosticV9FinalResultEnvelope } from "../../features/diagnostic/v9/attestation-verify";
import {
  projectVerifiedDiagnosticV9AnonymousReportV1,
  getDiagnosticV9ReportCopy,
  type DiagnosticV9ReportLocale,
} from "../../features/diagnostic/v9/anonymous-report";
import type { DiagnosticV9RecommendationResources } from "../../features/diagnostic/v9/recommendation-resources.server";

function formatDate(value: string, locale: DiagnosticV9ReportLocale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(date);
}

export function DiagnosticV9AnonymousReport({
  envelope,
  recommendationResources = {},
}: {
  envelope: VerifiedDiagnosticV9FinalResultEnvelope;
  recommendationResources?: DiagnosticV9RecommendationResources;
}) {
  const [locale, setLocale] = useState<DiagnosticV9ReportLocale>("es");
  const copy = getDiagnosticV9ReportCopy(locale);

  const report = projectVerifiedDiagnosticV9AnonymousReportV1(envelope, locale);
  return (
    <section className="df-screen__note diagnostic-v9-report" aria-labelledby="v9-report-heading">
      <div className="diagnostic-v9-report__toolbar">
        <h2 id="v9-report-heading">{copy.title}</h2>
        <label htmlFor="v9-report-locale">{copy.language}</label>
        <select id="v9-report-locale" value={locale} onChange={(event) => setLocale(event.currentTarget.value as DiagnosticV9ReportLocale)}>
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </div>

      <p>{copy.overview}</p>
      <p>{copy.completed}: {formatDate(report.completedAt, locale)}</p>

      <section aria-labelledby="v9-report-context-heading">
        <h3 id="v9-report-context-heading">{copy.currentSituation}</h3>
        <dl className="diagnostic-v9-report__context">
          {report.context.map((item) => (
            <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="v9-report-overall-heading">
        <h3 id="v9-report-overall-heading">{copy.overall}</h3>
        {report.overall.displayScore === null ? (
          <p role="status">{report.overall.summary}</p>
        ) : (
          <p className="diagnostic-v9-report__score" aria-label={`${copy.scoreAvailable} ${report.overall.displayScore} / 100`}>
            <strong>{report.overall.displayScore}</strong> / 100
          </p>
        )}
        <p>{copy.coverage}: <strong>{report.overall.assessed} {copy.assessed} {report.overall.applicable}</strong></p>
        <p>{report.evidenceNote}</p>
      </section>

      <section aria-labelledby="v9-report-strengths-heading">
        <h3 id="v9-report-strengths-heading">{copy.strengths}</h3>
        {report.strengths.length ? (
          <ul>{report.strengths.map((item) => <li key={item.dimensionId}><strong>{item.label}:</strong> {item.summary}</li>)}</ul>
        ) : <p>{copy.noStrengths}</p>}
      </section>

      <section aria-labelledby="v9-report-attention-heading">
        <h3 id="v9-report-attention-heading">{copy.attention}</h3>
        {report.attentionAreas.length ? (
          <ul>{report.attentionAreas.map((item) => (
            <li key={item.dimensionId}>
              <strong>{item.label}</strong>
              <ul>{item.signals.map((signal) => <li key={signal}>{signal}</li>)}</ul>
            </li>
          ))}</ul>
        ) : <p>{copy.noAttention}</p>}
      </section>

      <section aria-labelledby="v9-report-recommendations-heading">
        <h3 id="v9-report-recommendations-heading">{copy.recommendationHeading}</h3>
        {report.recommendations.items.length ? (
          <ol>
            {report.recommendations.items.map((recommendation) => (
              <li key={recommendation.id}>
                <p><strong>{recommendation.priorityLabel}</strong> · {report.dimensions.find((dimension) => dimension.id === recommendation.sourceDimensionId)?.label}</p>
                <h4>{recommendation.title}</h4>
                <p>{recommendation.why}</p>
                <p>{recommendation.action}</p>
                <p><strong>{locale === "es" ? "Objetivo" : "Goal"}:</strong> {recommendation.goal}</p>
                {(recommendationResources[recommendation.id] ?? []).length ? (
                  <div><p>{locale === "es" ? "Recursos públicos opcionales (no cambian el resultado):" : "Optional public resources (do not change the result):"}</p>
                    <ul>{recommendationResources[recommendation.id]!.map((resource) => <li key={`${resource.kind}:${resource.id}`}>
                      <a href={resource.href}>{resource.title}</a>{resource.kind === "learn" && locale === "en" ? " (contenido solo disponible en español)" : ""}{" — "}{resource.excerpt}
                    </li>)}</ul>
                  </div>
                ) : null}
                <p>
                  <strong>{locale === "es" ? "Estimación de planificación" : "Planning estimates"}:</strong>{" "}
                  {locale === "es" ? "impacto" : "impact"} {recommendation.planningLabels.impact}, {locale === "es" ? "urgencia" : "urgency"} {recommendation.planningLabels.urgency}, {locale === "es" ? "esfuerzo" : "effort"} {recommendation.planningLabels.effort}.
                </p>
              </li>
            ))}
          </ol>
        ) : <p>{report.recommendations.emptyState}</p>}
        <p>{report.recommendations.estimateNote}</p>
      </section>

      <details className="diagnostic-v9-report__dimensions">
        <summary>{copy.dimensionStatus}</summary>
        <ul>
          {report.dimensions.map((dimension) => (
            <li key={dimension.id}>
              <h4>{dimension.label}</h4>
              <p>{copy.applicability}: {dimension.applicability}</p>
              <p>{copy.score}: {dimension.score === null ? copy.noScore : `${dimension.score}/100`}</p>
              <p>{copy.confidence}: {dimension.confidence}</p>
              <p>{dimension.directEvidenceCount} {copy.direct}, {dimension.supportingEvidenceCount} {copy.supporting}, {dimension.uncertainEvidenceCount} {copy.uncertain}.</p>
              <p>{dimension.summary}</p>
            </li>
          ))}
        </ul>
      </details>

      <p>{report.nextStep}</p>
      <p>{report.limitations}</p>

      <details className="diagnostic-v9-report__attestation">
        <summary>{copy.attestation}</summary>
        <dl>
          <div><dt>ID</dt><dd><code>{report.source.attestationId}</code></dd></div>
          <div><dt>{copy.keyId}</dt><dd><code>{report.source.keyId}</code></dd></div>
          <div><dt>SHA-256</dt><dd><code>{report.source.resultDigest}</code></dd></div>
          <div><dt>{copy.resultVersion}</dt><dd><code>{report.source.resultVersion}</code></dd></div>
          <div><dt>{copy.scoringVersion}</dt><dd><code>{report.source.scoringVersion}</code></dd></div>
          <div><dt>{copy.expires}</dt><dd>{formatDate(report.expiresAt, locale)}</dd></div>
        </dl>
      </details>
    </section>
  );
}
