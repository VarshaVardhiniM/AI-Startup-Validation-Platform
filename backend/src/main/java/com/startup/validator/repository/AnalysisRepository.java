package com.startup.validator.repository;

import com.startup.validator.model.AnalysisResult;
import com.startup.validator.model.Idea;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AnalysisRepository extends JpaRepository<AnalysisResult, Long> {
    Optional<AnalysisResult> findByIdea(Idea idea);
}
