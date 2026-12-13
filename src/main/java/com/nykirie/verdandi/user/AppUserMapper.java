package com.nykirie.verdandi.user;

import com.nykirie.verdandi.user.dto.AppUserDTO;
import org.mapstruct.Mapper;

@Mapper
interface AppUserMapper {
    AppUserDTO toDto(AppUser user);
}
