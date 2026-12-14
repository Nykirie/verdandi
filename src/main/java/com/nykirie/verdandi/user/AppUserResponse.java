package com.nykirie.verdandi.user;

public record AppUserResponse(String email, Role role) {

    static AppUserResponse from(AppUser user) {
        return new AppUserResponse(user.getEmail(), user.getRole());
    }
}
