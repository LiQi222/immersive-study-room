package com.studyroom.service.impl;
import com.studyroom.entity.Discussion;
import com.studyroom.mapper.DiscussionMapper;
import com.studyroom.service.DiscussionService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DiscussionServiceImpl implements DiscussionService {
    private final DiscussionMapper mapper;
    public DiscussionServiceImpl(DiscussionMapper mapper) { this.mapper = mapper; }
    @Override public List<Discussion> getRecent(int limit) { return mapper.findRecent(limit); }
    @Override public Discussion post(Discussion d) { mapper.insert(d); return d; }
    @Override public void delete(Long id) { mapper.deleteById(id); }
}
