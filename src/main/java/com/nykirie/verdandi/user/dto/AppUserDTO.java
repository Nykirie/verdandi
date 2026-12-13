package com.nykirie.verdandi.user.dto;

import com.nykirie.verdandi.user.Role;

public record AppUserDTO(String email, Role role) {
}
