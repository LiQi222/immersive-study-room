package com.studyroom.controller;
import com.studyroom.dto.ApiResponse;
import com.studyroom.dto.LoginRequest;
import com.studyroom.dto.RegisterRequest;
import com.studyroom.entity.User;
import com.studyroom.service.UserService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;
    public UserController(UserService userService) { this.userService = userService; }

    @PostMapping("/register")
    public ApiResponse<User> register(@RequestBody RegisterRequest request) {
        try { return ApiResponse.success("注册成功", userService.register(request)); }
        catch (RuntimeException e) { return ApiResponse.error(400, e.getMessage()); }
    }

    @PostMapping("/login")
    public ApiResponse<User> login(@RequestBody LoginRequest request) {
        try { return ApiResponse.success("登录成功", userService.login(request)); }
        catch (RuntimeException e) { return ApiResponse.error(400, e.getMessage()); }
    }

    @PostMapping("/change-password")
    public ApiResponse<Void> changePassword(@RequestBody Map<String,Object> body) {
        try {
            Long userId = body.get("userId") != null
                ? Long.valueOf(body.get("userId").toString())
                : null;
            if (userId == null && body.get("username") != null) {
                LoginRequest lr = new LoginRequest();
                lr.setUsername((String)body.get("username"));
                lr.setPassword((String)body.get("oldPassword"));
                User u = userService.login(lr);
                userId = u.getId();
            }
            userService.changePassword(
                userId,
                (String)body.get("oldPassword"),
                (String)body.get("newPassword"));
            return ApiResponse.success("密码修改成功", null);
        } catch (RuntimeException e) { return ApiResponse.error(400, e.getMessage()); }
    }

    @GetMapping("/all")
    public ApiResponse<java.util.List<User>> all() {
        return ApiResponse.success(userService.findAll());
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        userService.deleteUser(id);
        return ApiResponse.success("删除成功", null);
    }
}
