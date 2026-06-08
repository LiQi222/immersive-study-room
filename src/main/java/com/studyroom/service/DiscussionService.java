package com.studyroom.service;
import com.studyroom.entity.Discussion;
import java.util.List;

public interface DiscussionService {
    List<Discussion> getRecent(int limit);
    Discussion post(Discussion d);
    void delete(Long id);
}
