package com.studyville.backend.repository;

import com.studyville.backend.model.UserSkillStat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserSkillStatRepository extends JpaRepository<UserSkillStat, Long> {
    List<UserSkillStat> findByUser_UserId(Long userId);
    Optional<UserSkillStat> findByUser_UserIdAndSkill_SkillId(Long userId, Long skillId);
}