package com.nykirie.verdandi.dto;

import java.util.List;

public record ServiceGroupResponse(String name, List<OfferedServiceResponse> services) {
}
