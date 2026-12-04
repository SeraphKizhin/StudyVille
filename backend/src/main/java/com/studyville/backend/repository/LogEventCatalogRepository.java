package com.studyville.backend.repository;

import com.studyville.backend.model.LogEventCatalog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LogEventCatalogRepository extends JpaRepository<LogEventCatalog, Long> {
    List<LogEventCatalog> findBySkillCategoryIn(List<String> categories);
}