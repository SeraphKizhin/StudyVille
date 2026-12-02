package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class CommentResponse {
    private Long commentId;
    private String username;
    private String commentText;
    private LocalDateTime createdAt;
}