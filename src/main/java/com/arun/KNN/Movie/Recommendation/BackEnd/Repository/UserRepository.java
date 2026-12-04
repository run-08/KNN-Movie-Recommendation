package com.arun.KNN.Movie.Recommendation.BackEnd.Repository;

import com.arun.KNN.Movie.Recommendation.BackEnd.Entity.User;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

@Repository
public interface UserRepository extends R2dbcRepository<User,String> {
    Mono<Boolean> existsByEmail(String email);
    Mono<User> findByEmail(String email);
}
