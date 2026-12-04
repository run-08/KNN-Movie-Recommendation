package com.arun.KNN.Movie.Recommendation.BackEnd.Service;

import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.LoginUser;
import com.arun.KNN.Movie.Recommendation.BackEnd.DTO.RegisterUser;
import com.arun.KNN.Movie.Recommendation.BackEnd.Entity.User;
import com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions.MissingLoginUserException;
import com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions.MissingRegisterUserException;
import com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions.UserAlreadyExistsException;
import com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions.UserNotFoundException;
import com.arun.KNN.Movie.Recommendation.BackEnd.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

@RequiredArgsConstructor
@Service
@Slf4j
public class UserService {
    private final UserRepository userRepository;
    public Mono<RegisterUser> registerUser(RegisterUser registerUser) {
        String email = registerUser.email();
        log.info("Registering user at Service Layer!{}", registerUser);
        if(registerUser == null){
            return
                    Mono
                            .error(
                                    new MissingRegisterUserException("registerUser is null"+(registerUser))
                            );
        }
        User user  = RegisterUserRToUser(registerUser);
        return
                userRepository
                        .existsByEmail(email)
                        .flatMap(exists -> {
                            if(exists){
                                return Mono
                                        .error(new UserAlreadyExistsException(email));
                            }
                            return
                                    userRepository.save(user);
                        })
                        .map(savedUser -> RegisterUser.
                                builder()
                                .email(savedUser.getEmail())
                                .name(savedUser.getName())
                                .password(null)
                                .build()
                        );
    }
    public Mono<RegisterUser> loginUser(LoginUser loginUser) {
        return
                userRepository
                        .findByEmail(loginUser.email())
                        .flatMap( user -> {
                            if(user == null){
                                return
                                        Mono
                                                .error(
                                                        new UserNotFoundException(loginUser.email())
                                                );
                            }
                            if(!loginUser.password().equals(user.getPassword())){
                                return Mono.error(
                                        new MissingLoginUserException()
                                );
                            }
                            return
                                    Mono
                                            .just(RegisterUser
                                                    .builder()
                                                    .name(user.getName())
                                                    .email(user.getEmail())
                                                    .password(null)
                                                    .build());
                        });
    }
    private User RegisterUserRToUser(RegisterUser registerUser){
        return
                User.builder()
                        .name(registerUser.name())
                        .email(registerUser.email())
                        .password(registerUser.password())
                        .build();
    }
}
