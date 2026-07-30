package com.startup.validator.repository;

import com.startup.validator.model.Idea;
import com.startup.validator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IdeaRepository extends JpaRepository<Idea, Long> {
    List<Idea> findByUser(User user);
    long countByUser(User user);
}
