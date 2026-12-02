package com.studyville.backend.repository;

import com.studyville.backend.model.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PostLikeRepository extends JpaRepository<PostLike, Long> {
    long countByPost_PostId(Long postId);
    boolean existsByPost_PostIdAndUser_UserId(Long postId, Long userId);
    Optional<PostLike> findByPost_PostIdAndUser_UserId(Long postId, Long userId);
}