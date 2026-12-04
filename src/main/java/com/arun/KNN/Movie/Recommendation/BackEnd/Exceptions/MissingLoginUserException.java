package com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions;

public class MissingLoginUserException extends Exception {
    public MissingLoginUserException(){
        super("Invalid Credentials");
    }
}
