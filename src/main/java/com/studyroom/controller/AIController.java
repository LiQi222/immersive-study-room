package com.studyroom.controller;

import com.studyroom.dto.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private static final String API_KEY = "sk-c16384f83ace4558aabbb7fc4bdb839e";
    private static final String API_URL = "https://api.deepseek.com/v1/chat/completions";

    @PostMapping("/suggest")
    public ApiResponse<String> suggest(@RequestBody Map<String, String> body) {
        String prompt = body.get("prompt");
        if (prompt == null || prompt.isBlank()) {
            return ApiResponse.error(400, "请输入提示内容");
        }
        try {
            String result = callDeepSeek(prompt);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "AI 服务调用失败: " + e.getMessage());
        }
    }

    private String callDeepSeek(String prompt) throws Exception {
        URI uri = new URI(API_URL);
        HttpURLConnection conn = (HttpURLConnection) uri.toURL().openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("Authorization", "Bearer " + API_KEY);
        conn.setDoOutput(true);
        conn.setConnectTimeout(30000);
        conn.setReadTimeout(60000);

        String jsonBody = "{\"model\":\"deepseek-v4-flash\",\"messages\":[{\"role\":\"user\",\"content\":\"" +
                jsonEscape(prompt) + "\"}],\"max_tokens\":1024,\"temperature\":0.7}";

        try (OutputStream os = conn.getOutputStream()) {
            os.write(jsonBody.getBytes(StandardCharsets.UTF_8));
        }

        int code = conn.getResponseCode();
        if (code != 200) {
            byte[] errBytes = conn.getErrorStream() != null ?
                    conn.getErrorStream().readAllBytes() : new byte[0];
            throw new RuntimeException("API 返回 " + code + ": " + new String(errBytes, StandardCharsets.UTF_8));
        }

        byte[] respBytes = conn.getInputStream().readAllBytes();
        String resp = new String(respBytes, StandardCharsets.UTF_8);

        int start = resp.indexOf("\"content\":\"");
        if (start < 0) throw new RuntimeException("AI 返回格式异常");
        start += 11;
        int end = resp.indexOf("\"", start);
        return resp.substring(start, end)
                .replace("\\n", "\n")
                .replace("\\t", "\t")
                .replace("\\\"", "\"");
    }

    private String jsonEscape(String s) {
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
