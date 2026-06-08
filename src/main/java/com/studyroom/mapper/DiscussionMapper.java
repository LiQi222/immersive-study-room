package com.studyroom.mapper;
import com.studyroom.entity.Discussion;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

@Mapper
public interface DiscussionMapper {
    List<Discussion> findRecent(int limit);
    int insert(Discussion d);
    int deleteById(Long id);
}
