
import { google } from "googleapis";
import { createGoogleOAuthClient } from "./client";

const tabs = [
  {
    title: "Transactions",
    headers: [
      "Transaction ID",
      "Type",
      "Amount",
      "Account ID",
      "Category ID",
      "Description",
      "Date",
      "Note",
      "Created At",
      "Updated At",
      "Deleted At",
    ],
  },
  {
    title: "Accounts",
    headers: [
      "Account ID",
      "Name",
      "Type",
      "Opening Balance",
      "Currency",
      "Created At",
      "Updated At",
      "Deleted At",
    ],
  },
  {
    title: "Categories",
    headers: [
      "Category ID",
      "Name",
      "Type",
      "Icon",
      "Color",
      "Is Default",
      "Created At",
      "Updated At",
      "Deleted At",
    ],
  },
  {
    title: "Budgets",
    headers: [
      "Budget ID",
      "Name",
      "Category ID",
      "Amount",
      "Period",
      "Start Date",
      "End Date",
      "Created At",
      "Updated At",
      "Deleted At",
    ],
  },
  {
    title: "Goals",
    headers: [
      "Goal ID",
      "Name",
      "Target Amount",
      "Saved Amount",
      "Target Date",
      "Created At",
      "Updated At",
      "Deleted At",
    ],
  },
];

function getColumnLetter(columnNumber: number): string {
  let result = "";
  let number = columnNumber;

  while (number > 0) {
    const remainder = (number - 1) % 26;

    result =
      String.fromCharCode(65 + remainder) + result;

    number = Math.floor((number - 1) / 26);
  }

  return result;
}

export async function createFinanceSpreadsheet(
  accessToken: string
): Promise<string> {
  const auth = createGoogleOAuthClient();

  auth.setCredentials({
    access_token: accessToken,
  });

  const sheets = google.sheets({
    version: "v4",
    auth,
  });

  const created = await sheets.spreadsheets.create({
    requestBody: {
      properties: {
        title: "NOCFI Personal Finance",
      },
      sheets: tabs.map((tab) => ({
        properties: {
          title: tab.title,
        },
      })),
    },
  });

  const spreadsheetId = created.data.spreadsheetId;

  if (!spreadsheetId) {
    throw new Error(
      "Could not create Google spreadsheet"
    );
  }

  for (const tab of tabs) {
    const lastColumn = getColumnLetter(
      tab.headers.length
    );

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `'${tab.title}'!A1:${lastColumn}1`,
      valueInputOption: "RAW",
      requestBody: {
        values: [tab.headers],
      },
    });
  }

  return spreadsheetId;
}
