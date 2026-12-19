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

    // 5-dimension feasibility sub-scores (0-100)
    private Integer marketFitScore;
    private Integer feasibilityScore;
    private Integer monetizationScore;
    private Integer competitionEdgeScore;
    private Integer scalabilityScore;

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

    // Financial & Cost Projections
    @Column(columnDefinition = "TEXT")
    private String mvpEstimatedCost;

    @Column(columnDefinition = "TEXT")
    private String breakEvenTimeline;

    @Column(columnDefinition = "TEXT")
    private String pricingStrategy;

    @Column(columnDefinition = "TEXT")
    private String financialProjections;

    // Cached 7-slide pitch deck JSON
    @Column(columnDefinition = "TEXT")
    private String pitchDeckJson;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
