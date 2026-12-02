package com.freshfarm.orbit.seed;

import com.freshfarm.orbit.entity.*;
import com.freshfarm.orbit.entity.enums.*;
import com.freshfarm.orbit.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;

/**
 * Seeds realistic demo data on first run: an admin, verified & pending farmers,
 * customers, categories, products, an order and a review - so the application
 * is immediately demo-ready (college major project / viva friendly).
 */
@Component
@org.springframework.core.annotation.Order(1)
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProductCategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // already seeded
        }

        // ---- Admin ----
        User admin = userRepository.save(User.builder()
                .name("Platform Admin")
                .email("admin@freshfarmorbit.com")
                .phone("9000000001")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .active(true)
                .build());

        // ---- Categories ----
        List<ProductCategory> categories = categoryRepository.saveAll(List.of(
                ProductCategory.builder().name("Rice").description("Rice varieties").active(true).build(),
                ProductCategory.builder().name("Pulses").description("Lentils and pulses").active(true).build(),
                ProductCategory.builder().name("Groundnuts").description("Groundnuts and peanuts").active(true).build(),
                ProductCategory.builder().name("Spices").description("Spices and condiments").active(true).build(),
                ProductCategory.builder().name("Millets").description("Millet varieties").active(true).build(),
                ProductCategory.builder().name("Vegetables").description("Fresh vegetables").active(true).build(),
                ProductCategory.builder().name("Fruits").description("Fresh fruits").active(true).build(),
                ProductCategory.builder().name("Organic Products").description("Certified organic produce").active(true).build()
        ));

        // ---- Verified Farmer 1 ----
        User farmerUser1 = userRepository.save(User.builder()
                .name("Ramesh Reddy").email("ramesh.farmer@freshfarmorbit.com").phone("9000000010")
                .password(passwordEncoder.encode("Farmer@123")).role(Role.FARMER).active(true).build());
        FarmerProfile farmer1 = farmerProfileRepository.save(FarmerProfile.builder()
                .user(farmerUser1).farmName("Reddy Organic Farms")
                .farmAddress("Plot 12, Shamshabad Road").village("Shamshabad").district("Rangareddy")
                .state("Telangana").pincode("501218")
                .latitude(17.2403).longitude(78.4294)
                .farmingType(FarmingType.ORGANIC)
                .description("Third-generation organic farm growing rice, millets and vegetables using natural farming methods.")
                .verificationStatus(VerificationStatus.VERIFIED)
                .verificationInfo("Land records and organic certification submitted.")
                .averageRating(4.7)
                .build());

        // ---- Verified Farmer 2 ----
        User farmerUser2 = userRepository.save(User.builder()
                .name("Lakshmi Devi").email("lakshmi.farmer@freshfarmorbit.com").phone("9000000011")
                .password(passwordEncoder.encode("Farmer@123")).role(Role.FARMER).active(true).build());
        FarmerProfile farmer2 = farmerProfileRepository.save(FarmerProfile.builder()
                .user(farmerUser2).farmName("Lakshmi Spice Gardens")
                .farmAddress("Village Road, Guntur").village("Pedakakani").district("Guntur")
                .state("Andhra Pradesh").pincode("522509")
                .latitude(16.3067).longitude(80.4365)
                .farmingType(FarmingType.NATURAL)
                .description("Specializes in turmeric, chilli and spice cultivation with traditional sun-drying methods.")
                .verificationStatus(VerificationStatus.VERIFIED)
                .verificationInfo("Farm ownership documents verified.")
                .averageRating(4.5)
                .build());

        // ---- Pending Farmer ----
        User farmerUser3 = userRepository.save(User.builder()
                .name("Suresh Patel").email("suresh.farmer@freshfarmorbit.com").phone("9000000012")
                .password(passwordEncoder.encode("Farmer@123")).role(Role.FARMER).active(true).build());
        farmerProfileRepository.save(FarmerProfile.builder()
                .user(farmerUser3).farmName("Patel Fresh Produce")
                .farmAddress("Nashik Highway").village("Niphad").district("Nashik")
                .state("Maharashtra").pincode("422303")
                .latitude(20.0859).longitude(73.7947)
                .farmingType(FarmingType.CONVENTIONAL)
                .description("Grows onions, tomatoes and seasonal vegetables.")
                .verificationStatus(VerificationStatus.PENDING)
                .verificationInfo("Awaiting admin review of submitted documents.")
                .build());

        // ---- Customers ----
        User customerUser1 = userRepository.save(User.builder()
                .name("Anjali Sharma").email("anjali@example.com").phone("9000000020")
                .password(passwordEncoder.encode("Customer@123")).role(Role.CUSTOMER).active(true).build());
        CustomerProfile customer1 = customerProfileRepository.save(CustomerProfile.builder()
                .user(customerUser1).address("Flat 302, Jubilee Hills").city("Hyderabad")
                .state("Telangana").pincode("500033")
                .latitude(17.4239).longitude(78.4738)
                .build());

        User customerUser2 = userRepository.save(User.builder()
                .name("Vikram Rao").email("vikram@example.com").phone("9000000021")
                .password(passwordEncoder.encode("Customer@123")).role(Role.CUSTOMER).active(true).build());
        customerProfileRepository.save(CustomerProfile.builder()
                .user(customerUser2).address("12-4, Banjara Hills").city("Hyderabad")
                .state("Telangana").pincode("500034")
                .latitude(17.4126).longitude(78.4482)
                .build());

        // ---- Products ----
        ProductCategory rice = findCategory(categories, "Rice");
        ProductCategory spices = findCategory(categories, "Spices");
        ProductCategory millets = findCategory(categories, "Millets");
        ProductCategory vegetables = findCategory(categories, "Vegetables");
        ProductCategory groundnuts = findCategory(categories, "Groundnuts");

        LocalDate today = LocalDate.now();

        Product organicRice = productRepository.save(Product.builder()
                .farmer(farmer1).category(rice)
                .name("Organic Sona Masoori Rice").description("Naturally grown Sona Masoori rice, sun-dried and stone-milled.")
                .price(new BigDecimal("80")).unit("kg").minOrderQuantity(2.0).availableStock(150.0)
                .cultivationDate(today.minusMonths(4)).harvestDate(today.minusDays(20)).expiryDate(today.plusMonths(8))
                .storageMethod("Cool and dry place").farmingMethod("Organic").organic(true)
                .location("Shamshabad, Telangana").latitude(17.2403).longitude(78.4294)
                .status(ProductStatus.ACTIVE).build());

        Product groundnut = productRepository.save(Product.builder()
                .farmer(farmer1).category(groundnuts)
                .name("Farm Fresh Groundnuts").description("Sun-dried groundnuts, hand-picked and cleaned.")
                .price(new BigDecimal("140")).unit("kg").minOrderQuantity(1.0).availableStock(80.0)
                .cultivationDate(today.minusMonths(3)).harvestDate(today.minusDays(10)).expiryDate(today.plusMonths(6))
                .storageMethod("Airtight container").farmingMethod("Natural").organic(false)
                .location("Shamshabad, Telangana").latitude(17.2403).longitude(78.4294)
                .status(ProductStatus.ACTIVE).build());

        Product millet = productRepository.save(Product.builder()
                .farmer(farmer1).category(millets)
                .name("Finger Millet (Ragi)").description("Nutrient-rich ragi grown without chemical fertilizers.")
                .price(new BigDecimal("65")).unit("kg").minOrderQuantity(1.0).availableStock(100.0)
                .cultivationDate(today.minusMonths(5)).harvestDate(today.minusDays(15)).expiryDate(today.plusMonths(10))
                .storageMethod("Dry storage").farmingMethod("Organic").organic(true)
                .location("Shamshabad, Telangana").latitude(17.2403).longitude(78.4294)
                .status(ProductStatus.ACTIVE).build());

        Product turmeric = productRepository.save(Product.builder()
                .farmer(farmer2).category(spices)
                .name("Turmeric Powder").description("Traditionally sun-dried and stone-ground turmeric with high curcumin content.")
                .price(new BigDecimal("220")).unit("kg").minOrderQuantity(0.25).availableStock(60.0)
                .cultivationDate(today.minusMonths(8)).harvestDate(today.minusDays(30)).expiryDate(today.plusMonths(12))
                .storageMethod("Airtight container").farmingMethod("Natural").organic(false)
                .location("Guntur, Andhra Pradesh").latitude(16.3067).longitude(80.4365)
                .status(ProductStatus.ACTIVE).build());

        Product chilliPowder = productRepository.save(Product.builder()
                .farmer(farmer2).category(spices)
                .name("Guntur Chilli Powder").description("Fiery, aromatic chilli powder made from sun-dried Guntur chillies.")
                .price(new BigDecimal("260")).unit("kg").minOrderQuantity(0.25).availableStock(45.0)
                .cultivationDate(today.minusMonths(6)).harvestDate(today.minusDays(25)).expiryDate(today.plusMonths(9))
                .storageMethod("Cool and dry place").farmingMethod("Natural").organic(false)
                .location("Guntur, Andhra Pradesh").latitude(16.3067).longitude(80.4365)
                .status(ProductStatus.ACTIVE).build());

        Product tomatoes = productRepository.save(Product.builder()
                .farmer(farmer2).category(vegetables)
                .name("Fresh Tomatoes").description("Vine-ripened tomatoes harvested this week.")
                .price(new BigDecimal("35")).unit("kg").minOrderQuantity(1.0).availableStock(120.0)
                .cultivationDate(today.minusMonths(2)).harvestDate(today.minusDays(2)).expiryDate(today.plusDays(6))
                .storageMethod("Refrigerated").farmingMethod("Natural").organic(false)
                .location("Guntur, Andhra Pradesh").latitude(16.3067).longitude(80.4365)
                .status(ProductStatus.ACTIVE).build());

        // ---- Product images: generated SVG illustrations, stored as Base64 text in MySQL ----
        seedImage(organicRice, "\uD83C\uDF3E", "#dff0e1", "#9fd0a8");
        seedImage(groundnut, "\uD83E\uDD5C", "#fbeccd", "#f0c874");
        seedImage(millet, "\uD83C\uDF31", "#e4f1d6", "#b3d68f");
        seedImage(turmeric, "\uD83D\uDFE1", "#fdf0bf", "#f2c744");
        seedImage(chilliPowder, "\uD83C\uDF36\uFE0F", "#fbdcd6", "#ee8f80");
        seedImage(tomatoes, "\uD83C\uDF45", "#fde1d8", "#f2a08b");

        // ---- Sample order (customer1 buys from farmer1) ----
        Orders order = orderRepository.save(Orders.builder()
                .customer(customer1).farmer(farmer1)
                .deliveryAddress(customer1.getAddress() + ", " + customer1.getCity())
                .status(OrderStatus.DELIVERED)
                .totalAmount(organicRice.getPrice().multiply(new BigDecimal("5")))
                .build());

        orderItemRepository.save(OrderItem.builder()
                .order(order).product(organicRice).productNameSnapshot(organicRice.getName())
                .quantity(5.0).unitPrice(organicRice.getPrice())
                .lineTotal(organicRice.getPrice().multiply(new BigDecimal("5")))
                .build());

        organicRice.setOrderCount(1L);
        productRepository.save(organicRice);

        // ---- Sample review ----
        reviewRepository.save(Review.builder()
                .customer(customer1).product(organicRice).order(order)
                .rating(5).reviewText("Excellent quality rice, tastes exactly like farm-fresh grain. Delivery was quick too!")
                .build());

        organicRice.setAverageRating(5.0);
        productRepository.save(organicRice);

        System.out.println("=================================================");
        System.out.println(" FreshFarm Orbit - Demo data seeded successfully");
        System.out.println(" Admin login:    admin@freshfarmorbit.com / Admin@123");
        System.out.println(" Farmer login:   ramesh.farmer@freshfarmorbit.com / Farmer@123");
        System.out.println(" Customer login: anjali@example.com / Customer@123");
        System.out.println("=================================================");
    }

    private void seedImage(Product product, String emoji, String from, String to) {
        String svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'>"
                + "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
                + "<stop offset='0' stop-color='" + from + "'/><stop offset='1' stop-color='" + to + "'/></linearGradient></defs>"
                + "<rect width='400' height='300' fill='url(#g)'/>"
                + "<circle cx='320' cy='60' r='90' fill='white' fill-opacity='0.25'/>"
                + "<text x='200' y='185' font-size='120' text-anchor='middle'>" + emoji + "</text></svg>";
        productImageRepository.save(ProductImage.builder()
                .product(product)
                .imageBase64(Base64.getEncoder().encodeToString(svg.getBytes(StandardCharsets.UTF_8)))
                .contentType("image/svg+xml")
                .fileName(product.getName() + ".svg")
                .primary(true)
                .build());
    }

    private ProductCategory findCategory(List<ProductCategory> categories, String name) {
        return categories.stream().filter(c -> c.getName().equals(name)).findFirst().orElseThrow();
    }
}
