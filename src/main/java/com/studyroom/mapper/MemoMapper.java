package com.studyroom.mapper;

import com.studyroom.entity.Memo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface MemoMapper {
    List<Memo> findByUserId(@Param("userId") Long userId);
    Memo findById(@Param("id") Long id);
    int insert(Memo memo);
    int update(Memo memo);
    int delete(@Param("id") Long id);
    int updateCompleted(@Param("id") Long id, @Param("completed") Boolean completed);
    List<Memo> findAll();
}
