package com.studyville.backend.repository;

import com.studyville.backend.model.CosmeticItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CosmeticItemRepository extends JpaRepository<CosmeticItem, Long> {
}