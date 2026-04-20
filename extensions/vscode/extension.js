/* eslint-disable no-undef */
const vscode = require("vscode");
const WebSocket = require("ws");

let diagnostics;
let output;
let ws;

function getSettings() {
  const config = vscode.workspace.getConfiguration("accessibilityDevChecker");
  return {
    apiBaseUrl: config.get("apiBaseUrl", "http://localhost:3000").replace(/\/$/, ""),
    liveAnalyzeOnSave: config.get("liveAnalyzeOnSave", true)
  };
}

function scoreToSeverity(score) {
  if (score <= 30) return vscode.DiagnosticSeverity.Error;
  if (score <= 60) return vscode.DiagnosticSeverity.Warning;
  return vscode.DiagnosticSeverity.Information;
}

async function analyzeDocument(document) {
  if (!document) return;

  const text = document.getText();
  if (!text.trim()) return;

  const { apiBaseUrl } = getSettings();

  try {
    const response = await fetch(`${apiBaseUrl}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        html: text,
        sourceUrl: document.uri.toString()
      })
    });

    if (response.status === 402) {
      vscode.window.showWarningMessage(
        "Accessibility Dev Checker: access required. Complete checkout in the web app before analyzing from VS Code."
      );
      return;
    }

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const result = await response.json();
    const summary = result.summary;

    const firstLineRange = new vscode.Range(0, 0, 0, Math.max(0, document.lineAt(0).text.length));
    const diag = new vscode.Diagnostic(
      firstLineRange,
      `Accessibility score ${summary.score}/100 (${summary.totalIssues} issue${summary.totalIssues === 1 ? "" : "s"})`,
      scoreToSeverity(summary.score)
    );

    diagnostics.set(document.uri, [diag]);

    output.appendLine(
      `[Accessibility Dev Checker] ${document.fileName}: score ${summary.score}, critical ${summary.critical}, serious ${summary.serious}, moderate ${summary.moderate}, minor ${summary.minor}`
    );
  } catch (error) {
    output.appendLine(`[Accessibility Dev Checker] analysis failed: ${error.message}`);
  }
}

function connectWebSocket() {
  const { apiBaseUrl } = getSettings();
  const wsUrl = apiBaseUrl.replace(/^http/, "ws") + "/api/websocket";

  try {
    ws = new WebSocket(wsUrl);

    ws.on("open", () => {
      output.appendLine(`[Accessibility Dev Checker] websocket connected: ${wsUrl}`);
    });

    ws.on("message", (raw) => {
      output.appendLine(`[Accessibility Dev Checker] websocket: ${raw.toString()}`);
    });

    ws.on("error", () => {
      output.appendLine("[Accessibility Dev Checker] websocket unavailable, continuing with HTTP analysis.");
    });
  } catch {
    output.appendLine("[Accessibility Dev Checker] websocket initialization failed.");
  }
}

function activate(context) {
  diagnostics = vscode.languages.createDiagnosticCollection("accessibility-dev-checker");
  output = vscode.window.createOutputChannel("Accessibility Dev Checker");

  connectWebSocket();

  const command = vscode.commands.registerCommand("accessibilityDevChecker.analyzeCurrentFile", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showInformationMessage("Open an HTML/JSX/TSX file to run accessibility analysis.");
      return;
    }

    await analyzeDocument(editor.document);
    vscode.window.showInformationMessage("Accessibility Dev Checker analysis complete.");
  });

  const onSave = vscode.workspace.onDidSaveTextDocument(async (document) => {
    const supported = ["html", "javascriptreact", "typescriptreact"];
    if (!supported.includes(document.languageId)) return;
    if (!getSettings().liveAnalyzeOnSave) return;

    await analyzeDocument(document);
  });

  context.subscriptions.push(command, diagnostics, output, onSave);
}

function deactivate() {
  if (ws) {
    ws.close();
  }

  if (diagnostics) {
    diagnostics.dispose();
  }

  if (output) {
    output.dispose();
  }
}

module.exports = {
  activate,
  deactivate
};
