package com.freshfarm.orbit.seed;

import com.freshfarm.orbit.entity.*;
import com.freshfarm.orbit.entity.enums.*;
import com.freshfarm.orbit.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Base64;

/**
 * Adds extra demo farmers who sell the SAME produce (tomatoes, onions, rice) at different prices, so the
 * grouped marketplace ("one Tomato card -> every farmer's tomatoes") has something to show.
 * Idempotent: runs once, and also on databases that were seeded by an older version.
 */
@Component
@Order(2)
@RequiredArgsConstructor
public class DemoCatalogSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final ProductCategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByEmail("kiran.farmer@freshfarmorbit.com")) return;
        ProductCategory veg = categoryRepository.findByNameIgnoreCase("Vegetables").orElse(null);
        ProductCategory rice = categoryRepository.findByNameIgnoreCase("Rice").orElse(null);
        if (veg == null || rice == null) return; // base seed has not run

        Object[][] farmers = {
                {"Kiran Kumar", "kiran.farmer@freshfarmorbit.com", "9000000030", "Kumar Greens", "Chevella", "Rangareddy", "Telangana", 17.3050, 78.1360},
                {"Anitha Rao", "anitha.farmer@freshfarmorbit.com", "9000000031", "Rao Family Farm", "Medchal", "Medchal", "Telangana", 17.6300, 78.4810},
                {"Mohan Singh", "mohan.farmer@freshfarmorbit.com", "9000000032", "Singh Agro", "Vikarabad", "Vikarabad", "Telangana", 17.3380, 77.9040},
                {"Fatima Begum", "fatima.farmer@freshfarmorbit.com", "9000000033", "Begum Organic Fields", "Sangareddy", "Sangareddy", "Telangana", 17.6240, 78.0870},
        };
        // name, category(0 veg / 1 rice), price per farmer index 0..3, organic flag per farmer
        Object[][] items = {
                {"Tomato", 0, new int[]{28, 32, 36, 42}, new boolean[]{false, false, false, true}, 6, "\uD83C\uDF45", "#fde1d8", "#f2a08b"},
                {"Onion", 0, new int[]{24, 27, 30, 34}, new boolean[]{false, false, true, false}, 30, "\uD83E\uDDC5", "#f3e3f0", "#d7a6cf"},
                {"Sona Masoori Rice", 1, new int[]{62, 68, 74, 82}, new boolean[]{false, false, false, true}, 240, "\uD83C\uDF3E", "#dff0e1", "#9fd0a8"},
        };

        LocalDate today = LocalDate.now();
        for (int f = 0; f < farmers.length; f++) {
            Object[] d = farmers[f];
            User u = userRepository.save(User.builder().name((String) d[0]).email((String) d[1]).phone((String) d[2])
                    .password(passwordEncoder.encode("Farmer@123")).role(Role.FARMER).active(true).build());
            FarmerProfile fp = farmerProfileRepository.save(FarmerProfile.builder().user(u).farmName((String) d[3])
                    .village((String) d[4]).district((String) d[5]).state((String) d[6])
                    .latitude((Double) d[7]).longitude((Double) d[8])
                    .farmingType(f == 3 ? FarmingType.ORGANIC : FarmingType.NATURAL)
                    .description("Demo farm selling fresh produce directly to customers.")
                    .verificationStatus(VerificationStatus.VERIFIED).verificationInfo("Demo account")
                    .averageRating(4.0 + f * 0.2).build());

            for (Object[] it : items) {
                int[] prices = (int[]) it[2];
                boolean[] organic = (boolean[]) it[3];
                int shelfDays = (Integer) it[4];
                Product p = productRepository.save(Product.builder().farmer(fp)
                        .category(((Integer) it[1]) == 0 ? veg : rice)
                        .name((String) it[0]).description("Directly from " + d[3] + ".")
                        .price(new BigDecimal(prices[f])).unit("kg").minOrderQuantity(1.0).availableStock(100.0 + f * 20)
                        .cultivationDate(today.minusMonths(3)).harvestDate(today.minusDays(2 + f))
                        .expiryDate(today.plusDays(shelfDays)).storageMethod("Cool and dry place")
                        .farmingMethod(organic[f] ? "Organic" : "Natural").organic(organic[f])
                        .location(d[4] + ", " + d[6]).latitude((Double) d[7]).longitude((Double) d[8])
                        .status(ProductStatus.ACTIVE).build());
                String svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
                        + "<stop offset='0' stop-color='" + it[6] + "'/><stop offset='1' stop-color='" + it[7] + "'/></linearGradient></defs>"
                        + "<rect width='400' height='300' fill='url(#g)'/><text x='200' y='185' font-size='120' text-anchor='middle'>" + it[5] + "</text></svg>";
                productImageRepository.save(ProductImage.builder().product(p)
                        .imageBase64(Base64.getEncoder().encodeToString(svg.getBytes(StandardCharsets.UTF_8)))
                        .contentType("image/svg+xml").fileName(it[0] + ".svg").primary(true).build());
            }
        }
        System.out.println("Demo catalogue: added 4 farmers selling Tomato / Onion / Sona Masoori Rice (password Farmer@123)");
    }
}
