package com.studyroom.mapper;
import com.studyroom.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface UserMapper {
    User findByUsername(@Param("username") String username);
    User findById(@Param("id") Long id);
    int insert(User user);
    int updatePassword(@Param("id") Long id, @Param("password") String password);
    List<User> findAll();
    int deleteById(@Param("id") Long id);
}
