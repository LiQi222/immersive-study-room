package com.studyroom.service.impl;
import com.studyroom.entity.Memo;
import com.studyroom.mapper.MemoMapper;
import com.studyroom.service.MemoService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MemoServiceImpl implements MemoService {
    private final MemoMapper memoMapper;
    public MemoServiceImpl(MemoMapper memoMapper) { this.memoMapper = memoMapper; }

    @Override public List<Memo> listByUserId(Long userId) { return memoMapper.findByUserId(userId); }
    @Override public Memo findById(Long id) { return memoMapper.findById(id); }
    @Override public Memo create(Memo memo) { memoMapper.insert(memo); return memoMapper.findById(memo.getId()); }
    @Override public Memo update(Memo memo) { memoMapper.update(memo); return memoMapper.findById(memo.getId()); }
    @Override public void delete(Long id) { memoMapper.delete(id); }
    @Override public void toggleCompleted(Long id) { Memo m = memoMapper.findById(id); if (m != null) memoMapper.updateCompleted(id, m.getCompleted() == null || !m.getCompleted()); }
    @Override public List<Memo> findAll() { return memoMapper.findAll(); }
}
