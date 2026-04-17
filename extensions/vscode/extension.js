const vscode = require("vscode");
const WebSocket = require("ws");

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection("accessibility-dev-checker");

  const command = vscode.commands.registerCommand("accessibility-dev-checker.run", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage("Open an HTML or JSX file to run accessibility analysis.");
      return;
    }

    const source = editor.document.getText();
    try {
      await fetch("http://localhost:3000/api/websocket");
    } catch {
      // Continue; websocket may still be active.
    }

    const socket = new WebSocket("ws://localhost:3000/api/websocket");

    socket.on("open", () => {
      socket.send(JSON.stringify({ type: "analyze", html: source }));
    });

    socket.on("message", (raw) => {
      const payload = JSON.parse(raw.toString());

      if (payload.type === "report") {
        const report = payload.report;
        const firstLine = new vscode.Range(0, 0, 0, 1);
        const found = (report.issues || []).map(
          (issue) => new vscode.Diagnostic(firstLine, issue, vscode.DiagnosticSeverity.Warning)
        );
        diagnostics.set(editor.document.uri, found);
        vscode.window.showInformationMessage(report.message);
      }

      socket.close();
    });

    socket.on("error", () => {
      vscode.window.showErrorMessage("Could not reach Accessibility Dev Checker WebSocket endpoint.");
    });
  });

  context.subscriptions.push(command, diagnostics);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate
};
