package com.studyville.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "log_event_catalog")
@Data
@NoArgsConstructor
public class LogEventCatalog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long catalogId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String templateText;

    @Column(nullable = false, length = 40)
    private String skillCategory;

    @Column(nullable = false)
    private boolean notable;

    public LogEventCatalog(String templateText, String skillCategory, boolean notable) {
        this.templateText = templateText;
        this.skillCategory = skillCategory;
        this.notable = notable;
    }
}