package com.arun.KNN.Movie.Recommendation.BackEnd.Service;

import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.UserHistoryDTO;
import com.arun.KNN.Movie.Recommendation.BackEnd.Entity.UserHistory;
import com.arun.KNN.Movie.Recommendation.BackEnd.Repository.UserHistoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserHistoryService {
    private final UserHistoryRepository userHistoryRepository;
    public Mono<UserHistoryDTO> saveUserHistory(UserHistoryDTO userHistoryDTO) {
        log.info("Save user history at Service Layer!");
        UserHistory userHistory = UserHistoryDTOToUserHistory(userHistoryDTO);
        return
                userHistoryRepository
                        .save(userHistory)
                        .map(this::userHistoryToUserHistoryDTO)
                        .doOnNext(System.out::println);

    }
    public Flux<UserHistoryDTO> getAllUserHistory(String email){
        return
                userHistoryRepository
                        .findByEmail(email)
                        .map(this::userHistoryToUserHistoryDTO);
    }
    private UserHistory UserHistoryDTOToUserHistory(UserHistoryDTO userHistoryDTO) {
        return
                UserHistory
                        .builder()
                        .dateTime(userHistoryDTO.getDateTime())
                        .email(userHistoryDTO.getEmail())
                        .movieTitle(userHistoryDTO.getMovieTitle())
                        .build();
    }
    private UserHistoryDTO userHistoryToUserHistoryDTO(UserHistory userHistory) {
        return
                UserHistoryDTO
                        .builder()
                        .id(userHistory.getId())
                        .email(userHistory.getEmail())
                        .movieTitle(userHistory.getMovieTitle())
                        .dateTime(userHistory.getDateTime())
                        .build();
    }

}
