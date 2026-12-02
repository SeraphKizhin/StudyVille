package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class PostResponse {
    private Long postId;
    private String username;
    private String skillName;
    private int durationMinutes;
    private String contentText;
    private String imageUrl;
    private int bonusExpEarned;
    private LocalDateTime createdAt;
    private long likeCount;
    private boolean likedByCurrentUser;
    private List<CommentResponse> comments;
}