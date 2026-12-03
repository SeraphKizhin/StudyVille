package com.studyville.backend.service;

import com.studyville.backend.dto.InventoryItemResponse;
import com.studyville.backend.dto.ProfileResponse;
import com.studyville.backend.dto.SkillStatResponse;
import com.studyville.backend.model.FocusSession;
import com.studyville.backend.model.Post;
import com.studyville.backend.model.User;
import com.studyville.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final FocusSessionRepository focusSessionRepository;
    private final PostRepository postRepository;
    private final PostLikeRepository postLikeRepository;
    private final FocusSessionService focusSessionService;
    private final VirtualWorldService virtualWorldService;

    public ProfileResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        List<SkillStatResponse> skills = focusSessionService.getUserSkillStats(userId);
        List<InventoryItemResponse> allInventory = virtualWorldService.getUserInventory(userId);
        List<InventoryItemResponse> equippedItems = allInventory.stream()
                .filter(InventoryItemResponse::isEquipped)
                .toList();

        List<FocusSession> completedSessions = focusSessionRepository.findByUser_UserIdAndStatus(userId, "COMPLETED");
        int totalSessions = completedSessions.size();
        int totalMinutes = completedSessions.stream().mapToInt(FocusSession::getDurationMinutes).sum();
        int sessionExp = completedSessions.stream().mapToInt(FocusSession::getEarnedExp).sum();

        List<Post> userPosts = postRepository.findByUser_UserIdOrderByCreatedAtDesc(userId);
        int bonusExp = userPosts.stream().mapToInt(Post::getBonusExpEarned).sum();
        int totalExp = sessionExp + bonusExp;

        int highestSkillLevel = skills.stream()
                .mapToInt(SkillStatResponse::getCurrentLevel)
                .max()
                .orElse(1);

        List<Map<String, Object>> achievements = new ArrayList<>();
        achievements.add(buildAchievement("First Steps", "Complete your first Focus Session", "🌱", totalSessions >= 1));
        achievements.add(buildAchievement("Dedicated Villager", "Complete 5 Focus Sessions", "🔥", totalSessions >= 5));
        achievements.add(buildAchievement("Deep Focus", "Accumulate 60+ minutes of focus time", "⏳", totalMinutes >= 60));
        achievements.add(buildAchievement("Community Pillar", "Share a post-session proof on the Board", "📌", !userPosts.isEmpty()));
        achievements.add(buildAchievement("Wardrobe Collector", "Unlock 3 or more cosmetic items", "✨", allInventory.size() >= 3));
        achievements.add(buildAchievement("Rising Master", "Reach Level 5 in any skill", "🏆", highestSkillLevel >= 5));

        List<Map<String, Object>> myPosts = userPosts.stream().map(post -> {
            Map<String, Object> map = new HashMap<>();
            map.put("postId", post.getPostId());
            map.put("skillName", post.getFocusSession().getSkill().getSkillName());
            map.put("durationMinutes", post.getFocusSession().getDurationMinutes());
            map.put("contentText", post.getContentText());
            map.put("imageUrl", post.getImageUrl());
            map.put("likeCount", postLikeRepository.countByPost_PostId(post.getPostId()));
            map.put("createdAt", post.getCreatedAt());
            return map;
        }).toList();

        return new ProfileResponse(
                user.getUserId(),
                user.getUsername(),
                user.getCreatedAt(),
                totalSessions,
                totalMinutes,
                totalExp,
                allInventory.size(),
                skills,
                equippedItems,
                achievements,
                myPosts
        );
    }

    private Map<String, Object> buildAchievement(String title, String description, String icon, boolean unlocked) {
        return Map.of(
                "title", title,
                "description", description,
                "icon", icon,
                "unlocked", unlocked
        );
    }
}