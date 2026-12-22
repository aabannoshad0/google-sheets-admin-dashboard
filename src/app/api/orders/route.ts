
import { NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET() {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: "'Order'!A:G",
    });

    const rows = response.data.values || [];
    const headers = rows[0] || [];

    const orders = rows.slice(1).map((row) =>
      Object.fromEntries(headers.map((header, index) => [
        header,
        row[index] || "",
      ]))
    );

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Google Sheets error:", error);
    return NextResponse.json(
      { error: "Could not load orders from Google Sheets." },
      { status: 500 }
    );
  }
}
