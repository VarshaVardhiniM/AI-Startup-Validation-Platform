package com.startup.validator.repository;

import com.startup.validator.model.AnalysisResult;
import com.startup.validator.model.Idea;
import com.startup.validator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AnalysisRepository extends JpaRepository<AnalysisResult, Long> {
    Optional<AnalysisResult> findByIdea(Idea idea);
    List<AnalysisResult> findByIdeaUser(User user);
    void deleteByIdea(Idea idea);
}
