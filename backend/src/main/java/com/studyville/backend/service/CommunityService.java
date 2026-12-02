package com.studyville.backend.service;

import com.studyville.backend.dto.CommentResponse;
import com.studyville.backend.dto.PostResponse;
import com.studyville.backend.model.*;
import com.studyville.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommunityService {

    private static final int BONUS_EXP = 50;

    private final PostRepository postRepository;
    private final PostLikeRepository postLikeRepository;
    private final PostCommentRepository postCommentRepository;
    private final UserRepository userRepository;
    private final FocusSessionRepository focusSessionRepository;
    private final UserSkillStatRepository userSkillStatRepository;

    private int getExpThreshold(int level) {
        return level * 100;
    }

    @Transactional
    public Map<String, Object> createPost(Long userId, Long sessionId, String contentText, MultipartFile imageFile) {
        boolean hasText = contentText != null && !contentText.trim().isEmpty();
        boolean hasImage = imageFile != null && !imageFile.isEmpty();

        if (!hasText && !hasImage) {
            throw new IllegalArgumentException("Please enter a reflection or upload an image.");
        }
        if (postRepository.existsByFocusSession_SessionId(sessionId)) {
            throw new IllegalArgumentException("Proof has already been logged for this session.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        FocusSession session = focusSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Focus session not found."));

        String imageUrl = null;
        if (hasImage) {
            try {
                Path uploadDir = Path.of("uploads");
                Files.createDirectories(uploadDir);
                String cleanName = UUID.randomUUID() + "_" + imageFile.getOriginalFilename();
                Path target = uploadDir.resolve(cleanName);
                Files.copy(imageFile.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
                imageUrl = "/uploads/" + cleanName;
            } catch (IOException e) {
                throw new RuntimeException("Failed to save uploaded image.");
            }
        }

        Post post = new Post();
        post.setUser(user);
        post.setFocusSession(session);
        post.setContentText(hasText ? contentText.trim() : "");
        post.setImageUrl(imageUrl);
        post.setBonusExpEarned(BONUS_EXP);
        Post savedPost = postRepository.save(post);

        UserSkillStat stat = userSkillStatRepository
                .findByUser_UserIdAndSkill_SkillId(userId, session.getSkill().getSkillId())
                .orElseThrow(() -> new IllegalArgumentException("Skill stat not found."));

        int totalExp = stat.getCurrentExp() + BONUS_EXP;
        while (totalExp >= getExpThreshold(stat.getCurrentLevel())) {
            totalExp -= getExpThreshold(stat.getCurrentLevel());
            stat.setCurrentLevel(stat.getCurrentLevel() + 1);
        }
        stat.setCurrentExp(totalExp);
        userSkillStatRepository.save(stat);

        return Map.of(
                "postId", savedPost.getPostId(),
                "bonusExpEarned", BONUS_EXP,
                "newLevel", stat.getCurrentLevel(),
                "message", "Upload successful! +" + BONUS_EXP + " Bonus EXP gained!"
        );
    }

    public List<PostResponse> getCommunityFeed(Long currentUserId) {
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(post -> {
                    long likeCount = postLikeRepository.countByPost_PostId(post.getPostId());
                    boolean liked = currentUserId != null &&
                            postLikeRepository.existsByPost_PostIdAndUser_UserId(post.getPostId(), currentUserId);

                    List<CommentResponse> comments = postCommentRepository
                            .findByPost_PostIdOrderByCreatedAtAsc(post.getPostId())
                            .stream()
                            .map(c -> new CommentResponse(
                                    c.getCommentId(),
                                    c.getUser().getUsername(),
                                    c.getCommentText(),
                                    c.getCreatedAt()
                            ))
                            .toList();

                    return new PostResponse(
                            post.getPostId(),
                            post.getUser().getUsername(),
                            post.getFocusSession().getSkill().getSkillName(),
                            post.getFocusSession().getDurationMinutes(),
                            post.getContentText(),
                            post.getImageUrl(),
                            post.getBonusExpEarned(),
                            post.getCreatedAt(),
                            likeCount,
                            liked,
                            comments
                    );
                })
                .toList();
    }

    @Transactional
    public Map<String, Object> toggleLike(Long postId, Long userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found."));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        Optional<PostLike> existing = postLikeRepository.findByPost_PostIdAndUser_UserId(postId, userId);
        boolean liked;
        if (existing.isPresent()) {
            postLikeRepository.delete(existing.get());
            liked = false;
        } else {
            PostLike newLike = new PostLike();
            newLike.setPost(post);
            newLike.setUser(user);
            postLikeRepository.save(newLike);
            liked = true;
        }

        long likeCount = postLikeRepository.countByPost_PostId(postId);
        return Map.of("liked", liked, "likeCount", likeCount);
    }

    @Transactional
    public CommentResponse addComment(Long postId, Long userId, String commentText) {
        if (commentText == null || commentText.trim().isEmpty()) {
            throw new IllegalArgumentException("Comment cannot be empty.");
        }
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found."));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        PostComment comment = new PostComment();
        comment.setPost(post);
        comment.setUser(user);
        comment.setCommentText(commentText.trim());
        PostComment saved = postCommentRepository.save(comment);

        return new CommentResponse(
                saved.getCommentId(),
                user.getUsername(),
                saved.getCommentText(),
                saved.getCreatedAt()
        );
    }
}