package com.arun.KNN.Movie.Recommendation.BackEnd.Endpoint;

import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.LoginUser;
import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.RegisterUser;
import com.arun.KNN.Movie.Recommendation.BackEnd.Service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/knn/api/users")
@Slf4j
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    @PostMapping("/saveRegisterUser")
    public Mono<RegisterUser> saveRegisterUser(@Validated @RequestBody RegisterUser registerUser){
        log.info("saveRegisterUser at API {}", registerUser);
        return
                userService
                        .registerUser(registerUser);
    }
    @PostMapping("/login")
    public Mono<RegisterUser> loginRegisterUser(@Validated @RequestBody LoginUser loginUser){
        log.info("loginRegisterUser at API {}", loginUser);
        return
                userService
                        .loginUser(loginUser);
    }
}
