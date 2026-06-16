import { NextResponse } from "next/server";
import { fail } from "../../../../lib/api-response";
import { getReportData, reportTitles } from "../../../../lib/reports";

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function makeCsv(headers, rows) {
  const lines = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

function fileNameFromTitle(title) {
  return title.toLowerCase().replaceAll(" ", "-").replace(/[^a-z0-9-]/g, "");
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = reportTitles[searchParams.get("type")] ? searchParams.get("type") : "inventaris";
    const start = searchParams.get("start") || "";
    const end = searchParams.get("end") || "";
    const report = await getReportData(type, start, end);
    const csv = makeCsv(report.headers, report.rows);
    const filename = `${fileNameFromTitle(reportTitles[type])}.csv`;

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    return fail(error, 500);
  }
}
