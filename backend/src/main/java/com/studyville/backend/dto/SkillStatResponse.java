package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class SkillStatResponse {
    private Long skillId;
    private String skillName;
    private int currentLevel;
    private int currentExp;
    private int expToNextLevel;
}