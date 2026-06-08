package com.studyroom.service;
import com.studyroom.dto.LoginRequest;
import com.studyroom.dto.RegisterRequest;
import com.studyroom.entity.User;
import java.util.List;

public interface UserService {
    User register(RegisterRequest request);
    User login(LoginRequest request);
    User findById(Long id);
    void changePassword(Long userId, String oldPwd, String newPwd);
    List<User> findAll();
    void deleteUser(Long id);
}
