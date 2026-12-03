package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class SessionRewardResponse {
    private Long sessionId;
    private String skillName;
    private int earnedExp;
    private int newLevel;
    private int newCurrentExp;
    private int expToNextLevel;
    private boolean leveledUp;
    private InventoryItemResponse droppedItem;
}