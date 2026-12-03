package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@AllArgsConstructor
public class ProfileResponse {
    private Long userId;
    private String username;
    private LocalDateTime joinedAt;
    private int totalSessionsCompleted;
    private int totalFocusMinutes;
    private int totalExpEarned;
    private int totalCosmeticsUnlocked;
    private List<SkillStatResponse> skills;
    private List<InventoryItemResponse> equippedItems;
    private List<Map<String, Object>> achievements;
    private List<Map<String, Object>> myPosts;
}