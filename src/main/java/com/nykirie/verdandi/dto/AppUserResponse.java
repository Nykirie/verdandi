package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
public record AppUserResponse(String email, Role role) {

    public static AppUserResponse from(AppUser user) {
        return new AppUserResponse(user.getEmail(), user.getRole());
    }
}
