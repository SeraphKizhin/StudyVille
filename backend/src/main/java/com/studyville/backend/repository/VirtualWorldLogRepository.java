package com.studyville.backend.repository;

import com.studyville.backend.model.VirtualWorldLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VirtualWorldLogRepository extends JpaRepository<VirtualWorldLog, Long> {
    List<VirtualWorldLog> findTop20ByUser_UserIdOrderByGeneratedAtDesc(Long userId);
}