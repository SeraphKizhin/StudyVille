package com.studyville.backend.repository;

import com.studyville.backend.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findAllByOrderByCreatedAtDesc();
    boolean existsByFocusSession_SessionId(Long sessionId);
    List<Post> findByUser_UserIdOrderByCreatedAtDesc(Long userId);
}