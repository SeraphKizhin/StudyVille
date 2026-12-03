package com.studyville.backend.repository;

import com.studyville.backend.model.UserInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserInventoryRepository extends JpaRepository<UserInventory, Long> {
    List<UserInventory> findByUser_UserIdOrderByAcquiredAtDesc(Long userId);
    List<UserInventory> findByUser_UserIdAndIsEquippedTrue(Long userId);
    boolean existsByUser_UserIdAndItem_ItemId(Long userId, Long itemId);
}