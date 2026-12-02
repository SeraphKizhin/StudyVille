package com.studyville.backend.repository;

import com.studyville.backend.model.PostComment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PostCommentRepository extends JpaRepository<PostComment, Long> {
    List<PostComment> findByPost_PostIdOrderByCreatedAtAsc(Long postId);
}