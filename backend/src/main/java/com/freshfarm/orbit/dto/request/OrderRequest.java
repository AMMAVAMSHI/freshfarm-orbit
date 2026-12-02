package com.freshfarm.orbit.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OrderRequest {
    @NotBlank private String deliveryAddress;
    // if empty, order will be created from the customer's current cart
}
