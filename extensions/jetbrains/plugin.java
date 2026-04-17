package com.accessibilitydevchecker;

import com.intellij.openapi.actionSystem.AnAction;
import com.intellij.openapi.actionSystem.AnActionEvent;
import com.intellij.openapi.editor.Editor;
import com.intellij.openapi.project.Project;
import com.intellij.openapi.ui.Messages;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.WebSocket;
import java.nio.ByteBuffer;
import java.util.concurrent.CompletionStage;

public class AccessibilityAnalyzeAction extends AnAction {
    @Override
    public void actionPerformed(AnActionEvent event) {
        Project project = event.getProject();
        Editor editor = event.getData(com.intellij.openapi.actionSystem.CommonDataKeys.EDITOR);

        if (project == null || editor == null) {
            Messages.showErrorDialog("Open a file before running accessibility analysis.", "Accessibility Dev Checker");
            return;
        }

        String source = editor.getDocument().getText();
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest warmupRequest = HttpRequest.newBuilder(URI.create("http://localhost:3000/api/websocket")).GET().build();

        client.sendAsync(warmupRequest, java.net.http.HttpResponse.BodyHandlers.discarding())
                .exceptionally(error -> null)
                .thenCompose(unused -> client.newWebSocketBuilder()
                        .buildAsync(URI.create("ws://localhost:3000/api/websocket"), new WebSocket.Listener() {
                            @Override
                            public void onOpen(WebSocket webSocket) {
                                webSocket.sendText("{\"type\":\"analyze\",\"html\":" + quoteJson(source) + "}", true);
                                WebSocket.Listener.super.onOpen(webSocket);
                            }

                            @Override
                            public CompletionStage<?> onText(WebSocket webSocket, CharSequence data, boolean last) {
                                Messages.showInfoMessage(project, data.toString(), "Accessibility Dev Checker Report");
                                webSocket.sendClose(WebSocket.NORMAL_CLOSURE, "done");
                                return WebSocket.Listener.super.onText(webSocket, data, last);
                            }

                            @Override
                            public CompletionStage<?> onBinary(WebSocket webSocket, ByteBuffer data, boolean last) {
                                return WebSocket.Listener.super.onBinary(webSocket, data, last);
                            }

                            @Override
                            public void onError(WebSocket webSocket, Throwable error) {
                                Messages.showErrorDialog(project, "WebSocket connection failed: " + error.getMessage(), "Accessibility Dev Checker");
                            }
                        }));
    }

    private static String quoteJson(String input) {
        return "\"" + input.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\"";
    }
}
