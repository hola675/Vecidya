export type DiagnosticV9ResultRestoreRejection = "invalid" | "expired";

export function getDiagnosticV9ResultRestoreError(reason: DiagnosticV9ResultRestoreRejection): string {
  return reason === "expired"
    ? "El resultado expiró después de 24 horas. Inicia un diagnóstico nuevo."
    : "El resultado guardado no tiene un comprobante válido. Inicia un diagnóstico nuevo.";
}

export function shouldRestoreDiagnosticV9Run(previousRunId: string | null, currentRunId: string): boolean {
  return previousRunId !== currentRunId;
}
