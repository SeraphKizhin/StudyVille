package com.studyville.backend.repository;

import com.studyville.backend.model.FocusSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FocusSessionRepository extends JpaRepository<FocusSession, Long> {
    List<FocusSession> findByUser_UserIdOrderByStartTimeDesc(Long userId);
    List<FocusSession> findByUser_UserIdAndStatus(Long userId, String status);
}