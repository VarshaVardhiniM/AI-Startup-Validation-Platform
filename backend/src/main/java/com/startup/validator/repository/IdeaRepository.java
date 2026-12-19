package com.startup.validator.repository;

import com.startup.validator.model.Idea;
import com.startup.validator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface IdeaRepository extends JpaRepository<Idea, Long> {
    List<Idea> findByUser(User user);
    List<Idea> findByUserOrderByCreatedAtDesc(User user);
    Optional<Idea> findTopByUserOrderByCreatedAtDesc(User user);
    long countByUser(User user);
}
