package com.studyville.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "skills")
@Data
@NoArgsConstructor
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long skillId;

    @Column(nullable = false, unique = true, length = 50)
    private String skillName;

    @Column(columnDefinition = "TEXT")
    private String description;

    public Skill(String skillName, String description) {
        this.skillName = skillName;
        this.description = description;
    }
}