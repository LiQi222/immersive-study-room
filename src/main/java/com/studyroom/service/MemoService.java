package com.studyroom.service;
import com.studyroom.entity.Memo;
import java.util.List;

public interface MemoService {
    List<Memo> listByUserId(Long userId);
    Memo findById(Long id);
    Memo create(Memo memo);
    Memo update(Memo memo);
    void delete(Long id);
    void toggleCompleted(Long id);
    List<Memo> findAll();
}
