package com.arun.KNN.Movie.Recommendation.BackEnd.Endpoint;

import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.UserHistoryDTO;
import com.arun.KNN.Movie.Recommendation.BackEnd.Service.UserHistoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/knn/user/history")
@Slf4j
public class UserHistoryController {

    private final UserHistoryService userHistoryService;

    @PostMapping("/save")
    public Mono<UserHistoryDTO> saveUserHistory(@Validated @RequestBody UserHistoryDTO userHistoryDTO) {
        log.info("Save User History DTO at API {}", userHistoryDTO);
        return userHistoryService.saveUserHistory(userHistoryDTO);
    }

    @GetMapping("/getAllUserHistory")
    public Flux<UserHistoryDTO> getAllUserHistory(@RequestParam String email) {
        log.info("Get All User History DTO at API");
        return
                userHistoryService
                        .getAllUserHistory(email);
    }
}
