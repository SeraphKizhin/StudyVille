package com.studyville.backend.service;

import com.studyville.backend.dto.InventoryItemResponse;
import com.studyville.backend.dto.SessionRequest;
import com.studyville.backend.dto.SessionRewardResponse;
import com.studyville.backend.dto.SkillStatResponse;
import com.studyville.backend.model.FocusSession;
import com.studyville.backend.model.Skill;
import com.studyville.backend.model.User;
import com.studyville.backend.model.UserSkillStat;
import com.studyville.backend.repository.FocusSessionRepository;
import com.studyville.backend.repository.SkillRepository;
import com.studyville.backend.repository.UserRepository;
import com.studyville.backend.repository.UserSkillStatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FocusSessionService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final UserSkillStatRepository userSkillStatRepository;
    private final FocusSessionRepository focusSessionRepository;
    private final VirtualWorldService virtualWorldService;

    private int getExpThreshold(int level) {
        return level * 100;
    }

    public List<SkillStatResponse> getUserSkillStats(Long userId) {
        List<UserSkillStat> stats = userSkillStatRepository.findByUser_UserId(userId);
        return stats.stream()
                .map(stat -> new SkillStatResponse(
                        stat.getSkill().getSkillId(),
                        stat.getSkill().getSkillName(),
                        stat.getCurrentLevel(),
                        stat.getCurrentExp(),
                        getExpThreshold(stat.getCurrentLevel())
                ))
                .toList();
    }

    @Transactional
    public SessionRewardResponse completeSession(SessionRequest request) {
        if (request.getDurationMinutes() <= 0) {
            throw new IllegalArgumentException("Focus duration must be greater than 0 minutes.");
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        Skill skill = skillRepository.findById(request.getSkillId())
                .orElseThrow(() -> new IllegalArgumentException("Skill not found."));
        UserSkillStat stat = userSkillStatRepository
                .findByUser_UserIdAndSkill_SkillId(user.getUserId(), skill.getSkillId())
                .orElseThrow(() -> new IllegalArgumentException("Skill stat not found for user."));

        int earnedExp = request.getDurationMinutes() * 10;

        LocalDateTime endTime = LocalDateTime.now();
        FocusSession session = new FocusSession();
        session.setUser(user);
        session.setSkill(skill);
        session.setDurationMinutes(request.getDurationMinutes());
        session.setEarnedExp(earnedExp);
        session.setStartTime(endTime.minusMinutes(request.getDurationMinutes()));
        session.setEndTime(endTime);
        session.setStatus("COMPLETED");
        FocusSession savedSession = focusSessionRepository.save(session);

        int oldLevel = stat.getCurrentLevel();
        int totalExp = stat.getCurrentExp() + earnedExp;

        while (totalExp >= getExpThreshold(stat.getCurrentLevel())) {
            totalExp -= getExpThreshold(stat.getCurrentLevel());
            stat.setCurrentLevel(stat.getCurrentLevel() + 1);
        }
        stat.setCurrentExp(totalExp);
        userSkillStatRepository.save(stat);

        boolean leveledUp = stat.getCurrentLevel() > oldLevel;

        InventoryItemResponse droppedItem = virtualWorldService.rollAndGrantCosmetic(user, savedSession);
        virtualWorldService.logSessionActivity(user, skill.getSkillName(), request.getDurationMinutes());

        return new SessionRewardResponse(
                savedSession.getSessionId(),
                skill.getSkillName(),
                earnedExp,
                stat.getCurrentLevel(),
                stat.getCurrentExp(),
                getExpThreshold(stat.getCurrentLevel()),
                leveledUp,
                droppedItem
        );
    }

    @Transactional
    public void cancelSession(SessionRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        Skill skill = skillRepository.findById(request.getSkillId())
                .orElseThrow(() -> new IllegalArgumentException("Skill not found."));

        FocusSession session = new FocusSession();
        session.setUser(user);
        session.setSkill(skill);
        session.setDurationMinutes(request.getDurationMinutes());
        session.setEarnedExp(0);
        session.setStartTime(LocalDateTime.now());
        session.setEndTime(LocalDateTime.now());
        session.setStatus("CANCELLED");
        focusSessionRepository.save(session);
    }
}