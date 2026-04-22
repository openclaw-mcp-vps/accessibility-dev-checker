const vscode = require("vscode");
const WebSocket = require("ws");

let socket = null;
let diagnostics = null;
let outputChannel = null;
const pendingByUri = new Map();
let lastActiveUri = null;

function getConfig() {
  return vscode.workspace.getConfiguration("accessibilityDevChecker");
}

function getSocketUrl() {
  const config = getConfig();
  const base = String(config.get("serverUrl", "ws://localhost:3000/api/websocket"));
  const token = String(config.get("accessToken", ""));

  if (!token.trim()) {
    return null;
  }

  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}token=${encodeURIComponent(token)}`;
}

function log(message) {
  if (!outputChannel) {
    return;
  }

  outputChannel.appendLine(`[Accessibility Dev Checker] ${message}`);
}

function isSupportedLanguage(document) {
  return ["html", "javascriptreact", "typescriptreact", "vue", "svelte"].includes(
    document.languageId
  );
}

function connectSocket() {
  const socketUrl = getSocketUrl();
  if (!socketUrl) {
    vscode.window.showWarningMessage(
      "Accessibility Dev Checker: set accessibilityDevChecker.accessToken in settings before connecting."
    );
    return;
  }

  if (socket && socket.readyState === WebSocket.OPEN) {
    return;
  }

  socket = new WebSocket(socketUrl);

  socket.on("open", () => {
    log(`Connected to ${socketUrl}`);
    vscode.window.setStatusBarMessage("Accessibility Dev Checker connected", 2500);
    const editor = vscode.window.activeTextEditor;
    if (editor) {
      analyzeDocument(editor.document, "vscode-open");
    }
  });

  socket.on("message", (raw) => {
    try {
      const payload = JSON.parse(raw.toString());
      if (payload.type === "error") {
        log(`Server error: ${payload.message}`);
        return;
      }

      if (payload.type === "report" && payload.report) {
        applyReport(payload.report);
      }
    } catch (error) {
      log(`Malformed message: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  socket.on("close", () => {
    log("Connection closed");
    vscode.window.setStatusBarMessage("Accessibility Dev Checker disconnected", 2500);
  });

  socket.on("error", (error) => {
    log(`WebSocket error: ${error.message}`);
    vscode.window.showErrorMessage(`Accessibility Dev Checker socket error: ${error.message}`);
  });
}

function findLine(document, selector) {
  if (!selector || typeof selector !== "string") {
    return 0;
  }

  const text = document.getText();
  let searchTerm = selector;

  if (selector.startsWith("#")) {
    searchTerm = `id=\"${selector.slice(1)}\"`;
  } else if (selector.includes(".")) {
    const [tagName, className] = selector.split(".");
    searchTerm = `${tagName} class=\"${className}`;
  }

  const index = text.indexOf(searchTerm);
  if (index === -1) {
    return 0;
  }

  return document.positionAt(index).line;
}

function toSeverity(level) {
  if (level === "critical" || level === "high") {
    return vscode.DiagnosticSeverity.Error;
  }

  if (level === "serious" || level === "medium" || level === "moderate") {
    return vscode.DiagnosticSeverity.Warning;
  }

  return vscode.DiagnosticSeverity.Information;
}

function buildDiagnostics(report, document) {
  const config = getConfig();
  const maxDiagnostics = Number(config.get("maxDiagnostics", 20));
  const items = [];

  for (const violation of report.violations || []) {
    items.push({
      message: `[WCAG] ${violation.help}: ${violation.description}`,
      level: violation.impact,
      selector: violation.selectors && violation.selectors.length ? violation.selectors[0] : ""
    });
  }

  for (const issue of report.keyboard || []) {
    items.push({
      message: `[Keyboard] ${issue.message} ${issue.recommendation}`,
      level: issue.severity,
      selector: issue.selector
    });
  }

  for (const issue of report.aria || []) {
    items.push({
      message: `[ARIA] ${issue.message} ${issue.recommendation}`,
      level: issue.severity,
      selector: issue.selector
    });
  }

  return items.slice(0, maxDiagnostics).map((item) => {
    const line = findLine(document, item.selector);
    const range = new vscode.Range(line, 0, line, Math.max(1, document.lineAt(line).text.length));
    const diagnostic = new vscode.Diagnostic(range, item.message, toSeverity(item.level));
    diagnostic.source = "accessibility-dev-checker";
    return diagnostic;
  });
}

function applyReport(report) {
  const uri = lastActiveUri;
  if (!uri || !diagnostics) {
    return;
  }

  const document = vscode.workspace.textDocuments.find((entry) => entry.uri.toString() === uri);
  if (!document) {
    return;
  }

  diagnostics.set(document.uri, buildDiagnostics(report, document));

  const transcript = Array.isArray(report.screenReader?.transcript)
    ? report.screenReader.transcript.slice(0, 6).join(" | ")
    : "No transcript";

  log(
    `Score ${report.summary.score}/100 · Violations ${report.summary.violations} · Keyboard ${report.summary.keyboardIssues} · ARIA ${report.summary.ariaIssues}`
  );
  log(`Screen reader preview: ${transcript}`);
}

function analyzeDocument(document, source) {
  if (!socket || socket.readyState !== WebSocket.OPEN || !isSupportedLanguage(document)) {
    return;
  }

  lastActiveUri = document.uri.toString();
  const payload = {
    type: "analyze",
    source,
    markup: document.getText()
  };

  socket.send(JSON.stringify(payload));
}

function scheduleAnalyze(document, source) {
  const key = document.uri.toString();
  if (pendingByUri.has(key)) {
    clearTimeout(pendingByUri.get(key));
  }

  const handle = setTimeout(() => {
    pendingByUri.delete(key);
    analyzeDocument(document, source);
  }, 500);

  pendingByUri.set(key, handle);
}

function activate(context) {
  outputChannel = vscode.window.createOutputChannel("Accessibility Dev Checker");
  diagnostics = vscode.languages.createDiagnosticCollection("accessibility-dev-checker");

  context.subscriptions.push(outputChannel, diagnostics);

  context.subscriptions.push(
    vscode.commands.registerCommand("accessibilityDevChecker.connect", () => {
      connectSocket();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("accessibilityDevChecker.runNow", () => {
      connectSocket();
      const editor = vscode.window.activeTextEditor;
      if (editor) {
        analyzeDocument(editor.document, "vscode-command");
      }
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument((document) => {
      if (!isSupportedLanguage(document)) {
        return;
      }

      scheduleAnalyze(document, "vscode-save");
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (!isSupportedLanguage(event.document)) {
        return;
      }

      scheduleAnalyze(event.document, "vscode-change");
    })
  );

  connectSocket();
}

function deactivate() {
  if (socket) {
    socket.close();
    socket = null;
  }

  if (diagnostics) {
    diagnostics.clear();
    diagnostics.dispose();
  }

  if (outputChannel) {
    outputChannel.dispose();
  }
}

module.exports = {
  activate,
  deactivate
};
