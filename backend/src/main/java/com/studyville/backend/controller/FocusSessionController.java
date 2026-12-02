package com.studyville.backend.controller;

import com.studyville.backend.dto.SessionRequest;
import com.studyville.backend.dto.SessionRewardResponse;
import com.studyville.backend.dto.SkillStatResponse;
import com.studyville.backend.service.FocusSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/focus")
@RequiredArgsConstructor
public class FocusSessionController {

    private final FocusSessionService focusSessionService;

    @GetMapping("/skills/{userId}")
    public ResponseEntity<List<SkillStatResponse>> getUserSkills(@PathVariable Long userId) {
        return ResponseEntity.ok(focusSessionService.getUserSkillStats(userId));
    }

    @PostMapping("/complete")
    public ResponseEntity<?> completeSession(@RequestBody SessionRequest request) {
        try {
            SessionRewardResponse response = focusSessionService.completeSession(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/cancel")
    public ResponseEntity<?> cancelSession(@RequestBody SessionRequest request) {
        try {
            focusSessionService.cancelSession(request);
            return ResponseEntity.ok(Map.of("message", "Session cancelled. Rewards forfeited."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}