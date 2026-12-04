import type { ReportDateRangeInput } from "@pawnsystem/shared/payload-contracts/ticket.contract.ts";
import type {
  XmlReportConnectionResult,
  XmlReportPreviewResult,
  XmlReportSubmissionResult,
} from "@pawnsystem/shared/payload-contracts/xmlReport.contract.ts";
import { apiUrl, jsonBody, requestJson } from "./http";

// The server talks to LeadsOnline, which can take up to 30 seconds per request
// (one per ticket when submitting), so these calls wait longer than usual.
const CONNECTION_TIMEOUT_MS = 70_000;
const SUBMIT_TIMEOUT_MS = 10 * 60_000;

// The server holds the LeadsOnline login and applies every rule.
function checkXmlReportConnectionHttp() {
  return requestJson<XmlReportConnectionResult>(
    apiUrl("/xml-reports/connection"),
    { timeoutMs: CONNECTION_TIMEOUT_MS },
  );
}

function loadXmlReportPreviewHttp(input: ReportDateRangeInput) {
  const url = apiUrl("/xml-reports/preview");
  url.searchParams.set("from_date", input.from_date);
  url.searchParams.set("to_date", input.to_date);
  return requestJson<XmlReportPreviewResult>(url);
}

function submitXmlReportHttp(input: ReportDateRangeInput) {
  return requestJson<XmlReportSubmissionResult>(apiUrl("/xml-reports/submit"), {
    ...jsonBody("POST", input),
    timeoutMs: SUBMIT_TIMEOUT_MS,
  });
}

export const xmlReportApi = {
  checkConnection: () => checkXmlReportConnectionHttp(),
  loadPreview: (input: ReportDateRangeInput) => loadXmlReportPreviewHttp(input),
  submitReport: (input: ReportDateRangeInput) => submitXmlReportHttp(input),
};
