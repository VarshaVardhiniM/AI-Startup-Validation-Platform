package com.startup.validator.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ideas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Idea {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String name;
    private String industry;
    private String targetAudience;
    private String revenueModel;
    
    @Column(columnDefinition = "TEXT")
    private String problemStatement;
    
    @Column(columnDefinition = "TEXT")
    private String solutionDescription;
    
    @Column(columnDefinition = "TEXT")
    private String detailedDescription;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
