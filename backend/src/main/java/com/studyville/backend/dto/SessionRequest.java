package com.studyville.backend.dto;

import lombok.Data;

@Data
public class SessionRequest {
    private Long userId;
    private Long skillId;
    private int durationMinutes;
}