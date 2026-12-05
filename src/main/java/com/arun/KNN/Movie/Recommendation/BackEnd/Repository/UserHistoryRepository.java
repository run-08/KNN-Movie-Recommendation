package com.arun.KNN.Movie.Recommendation.BackEnd.Repository;

import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.UserHistoryDTO;
import com.arun.KNN.Movie.Recommendation.BackEnd.Entity.UserHistory;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

@Repository
public interface UserHistoryRepository extends R2dbcRepository<UserHistory, Long> {
    Flux<UserHistory> findByEmail(String email);
}
