package com.studyroom.service.impl;
import com.studyroom.dto.LoginRequest;
import com.studyroom.dto.RegisterRequest;
import com.studyroom.entity.User;
import com.studyroom.mapper.UserMapper;
import com.studyroom.service.UserService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserServiceImpl implements UserService {
    private final UserMapper userMapper;
    public UserServiceImpl(UserMapper userMapper) { this.userMapper = userMapper; }

    @Override public User register(RegisterRequest request) {
        User exist = userMapper.findByUsername(request.getUsername());
        if (exist != null) throw new RuntimeException("用户名已存在");
        User u = new User();
        u.setUsername(request.getUsername());
        u.setPassword(request.getPassword());
        u.setNickname(request.getNickname() != null ? request.getNickname() : request.getUsername());
        u.setRole("user");
        userMapper.insert(u);
        u.setPassword(null);
        return u;
    }

    @Override public User login(LoginRequest request) {
        User u = userMapper.findByUsername(request.getUsername());
        if (u == null) throw new RuntimeException("用户不存在");
        if (!request.getPassword().equals(u.getPassword())) throw new RuntimeException("密码错误");
        u.setPassword(null);
        return u;
    }

    @Override public User findById(Long id) {
        User u = userMapper.findById(id);
        if (u != null) u.setPassword(null);
        return u;
    }

    @Override public void changePassword(Long userId, String oldPwd, String newPwd) {
        User u = userMapper.findById(userId);
        if (u == null) throw new RuntimeException("用户不存在");
        if (!oldPwd.equals(u.getPassword())) throw new RuntimeException("原密码错误");
        userMapper.updatePassword(userId, newPwd);
    }

    @Override public List<User> findAll() {
        List<User> list = userMapper.findAll();
        for (User u : list) u.setPassword(null);
        return list;
    }
    @Override public void deleteUser(Long id) { userMapper.deleteById(id); }
}
