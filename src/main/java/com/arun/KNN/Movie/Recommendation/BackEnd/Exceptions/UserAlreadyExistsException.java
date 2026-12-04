package com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions;

public class UserAlreadyExistsException extends Exception {
    public UserAlreadyExistsException(String email) {
        super(email+" already exists");
    }
}
