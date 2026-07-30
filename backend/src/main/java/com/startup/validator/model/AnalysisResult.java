package com.startup.validator.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "analyses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "idea_id", nullable = false)
    private Idea idea;

    private int overallScore;
    
    @Column(columnDefinition = "TEXT")
    private String summary;
    
    @Column(columnDefinition = "TEXT")
    private String strengths;
    
    @Column(columnDefinition = "TEXT")
    private String weaknesses;
    
    @Column(columnDefinition = "TEXT")
    private String opportunities;
    
    @Column(columnDefinition = "TEXT")
    private String threats;
    
    @Column(columnDefinition = "TEXT")
    private String marketDemand;
    
    @Column(columnDefinition = "TEXT")
    private String competitorAnalysis;
    
    @Column(columnDefinition = "TEXT")
    private String recommendations;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
