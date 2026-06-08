package com.studyroom.controller;
import com.studyroom.dto.ApiResponse;
import com.studyroom.entity.Discussion;
import com.studyroom.service.DiscussionService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/discussions")
public class DiscussionController {
    private final DiscussionService service;
    public DiscussionController(DiscussionService service) { this.service = service; }

    @GetMapping
    public ApiResponse<List<Discussion>> list(@RequestParam(defaultValue = "50") int limit) {
        return ApiResponse.success(service.getRecent(limit));
    }

    @PostMapping
    public ApiResponse<Discussion> post(@RequestBody Discussion d) {
        return ApiResponse.success("发送成功", service.post(d));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.success("删除成功", null);
    }
}
