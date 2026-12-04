package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class WorldLogResponse {
    private Long logId;
    private String logText;
    private boolean notable;
    private LocalDateTime generatedAt;
}