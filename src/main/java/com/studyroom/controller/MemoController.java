package com.studyroom.controller;
import com.studyroom.dto.ApiResponse;
import com.studyroom.entity.Memo;
import com.studyroom.service.MemoService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/memos")
public class MemoController {
    private final MemoService memoService;
    public MemoController(MemoService memoService) { this.memoService = memoService; }

    @GetMapping
    public ApiResponse<List<Memo>> list(@RequestParam Long userId) {
        return ApiResponse.success(memoService.listByUserId(userId));
    }

    @GetMapping("/{id}")
    public ApiResponse<Memo> get(@PathVariable Long id) {
        Memo memo = memoService.findById(id);
        if (memo == null) return ApiResponse.error(404, "备忘录不存在");
        return ApiResponse.success(memo);
    }

    @PostMapping
    public ApiResponse<Memo> create(@RequestBody Memo memo) {
        return ApiResponse.success("创建成功", memoService.create(memo));
    }

    @PutMapping("/{id}")
    public ApiResponse<Memo> update(@PathVariable Long id, @RequestBody Memo memo) {
        memo.setId(id);
        return ApiResponse.success("更新成功", memoService.update(memo));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        memoService.delete(id);
        return ApiResponse.success("删除成功", null);
    }

    @PutMapping("/{id}/toggle")
    public ApiResponse<Void> toggle(@PathVariable Long id) {
        memoService.toggleCompleted(id);
        return ApiResponse.success("切换成功", null);
    }

    @GetMapping("/all")
    public ApiResponse<List<Memo>> all() {
        return ApiResponse.success(memoService.findAll());
    }
}
