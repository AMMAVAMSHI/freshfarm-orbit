package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.response.AIChatResponse;
import com.freshfarm.orbit.dto.response.FarmerDTO;
import com.freshfarm.orbit.dto.response.ProductGroupDTO;
import com.freshfarm.orbit.entity.CustomerProfile;
import com.freshfarm.orbit.entity.FarmerProfile;
import com.freshfarm.orbit.entity.Orders;
import com.freshfarm.orbit.entity.enums.VerificationStatus;
import com.freshfarm.orbit.repository.CustomerProfileRepository;
import com.freshfarm.orbit.repository.FarmerProfileRepository;
import com.freshfarm.orbit.repository.OrderRepository;
import com.freshfarm.orbit.service.FarmerService;
import com.freshfarm.orbit.service.ProductService;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.enums.ProductStatus;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.service.AIService;
import com.freshfarm.orbit.util.FreshnessCalculator;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * FreshFarm AI - marketplace assistant built on Spring AI's ChatClient.
 *
 * The OpenAI key is configured on the backend only (spring.ai.openai.api-key) and is never
 * sent to the React app. Before every call we retrieve a small slice of LIVE marketplace
 * products and pass it as grounding context so answers refer to real farmers, prices and
 * freshness data instead of invented ones. If AI is disabled or the provider call fails,
 * the assistant falls back to answering directly from the same marketplace data.
 */
@Slf4j
@Service
@Transactional(readOnly = true)
public class AIServiceImpl implements AIService {

    private static final String SYSTEM_PROMPT = """
            You are FreshFarm AI, the shopping assistant for FreshFarm Orbit, a direct
            Farmer-to-Customer marketplace. Help customers with product questions,
            freshness and storage guidance, recommendations, price comparison and how to
            use the marketplace (cart, checkout, chatting with farmers).

            You receive a snapshot of real marketplace products as CONTEXT. Base every claim
            about specific products, farmers, prices, stock or freshness ONLY on that context.
            If the context does not contain what was asked, say so plainly and give general
            advice clearly labelled as general advice. Keep answers short, friendly and
            practical, and mention the farmer and price when recommending a product.
            PRICE COMPARISON: when asked whether a price is fair or how it compares with the market,
            compare the listed prices in CONTEXT with each other and, separately, with your general
            knowledge of typical Indian open-market retail prices. Always label market figures as
            approximate estimates (you have no live mandi feed) and never present them as exact.
            SITE QUESTIONS: you can also answer questions about the website itself using the CONTEXT:
            nearby farmers (with distance), the list of verified farmers, which products exist and what
            range of prices farmers charge for them, the customer's own recent orders, and the SITE GUIDE
            (how to order, chat, notifications, expiry rules). If the context has no data for a question
            (for example the customer has not set a location), say what is missing and how to fix it.
            Politely decline questions unrelated to food, farming or this marketplace.
            Never claim a product is certified organic, medically safe or free of
            adulteration beyond what the listing states.
            """;

    private static final Set<String> STOP_WORDS = Set.of("the", "and", "for", "with", "what", "which", "how",
            "can", "you", "are", "is", "a", "an", "to", "of", "in", "on", "me", "my", "i", "do", "does", "any",
            "have", "has", "get", "buy", "show", "find", "need", "want", "please", "from", "best", "good", "price");

    private final ProductRepository productRepository;
    private final ChatClient chatClient;
    private final boolean aiEnabled;
    private final String apiKey;
    private final ProductService productService;
    private final FarmerService farmerService;
    private final FarmerProfileRepository farmerProfileRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final OrderRepository orderRepository;

    private static final String SITE_GUIDE = """
            - Marketplace shows one card per product (e.g. Tomato). Open it to compare every farmer who sells it, sorted by price, rating, freshness or distance.
            - Every farmer is verified by an admin. Product photos are captured live with the farmer's camera and stamped with time and GPS location.
            - Add to cart, then checkout from the Cart page. Orders can be tracked under My Orders.
            - Use "Chat with Farmer" on a product page to message the farmer. All conversations are in the Chat section.
            - The bell icon shows notifications (messages, order updates). The Price Compare page compares farmer prices with the market.
            - Products past their expiry date are marked "Item expired", hidden from customers, and the farmer is notified to remove them.
            - Nearby farmers uses the location saved in the customer profile or the browser location.
            """;

    public AIServiceImpl(ProductRepository productRepository,
                         ProductService productService,
                         FarmerService farmerService,
                         FarmerProfileRepository farmerProfileRepository,
                         CustomerProfileRepository customerProfileRepository,
                         OrderRepository orderRepository,
                         ChatClient.Builder chatClientBuilder,
                         @Value("${app.ai.enabled:false}") boolean aiEnabled,
                         @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.productRepository = productRepository;
        this.productService = productService;
        this.farmerService = farmerService;
        this.farmerProfileRepository = farmerProfileRepository;
        this.customerProfileRepository = customerProfileRepository;
        this.orderRepository = orderRepository;
        this.chatClient = chatClientBuilder.defaultSystem(SYSTEM_PROMPT).build();
        this.aiEnabled = aiEnabled;
        this.apiKey = apiKey;
    }

    @Override
    public AIChatResponse chat(Long customerId, String message) {
        List<Product> relevant;
        String siteContext;
        try {
            relevant = findRelevantProducts(message);
        } catch (Exception e) {
            log.warn("Product lookup for AI context failed: {}", e.getMessage());
            relevant = List.of();
        }
        try {
            siteContext = buildSiteContext(customerId, message);
        } catch (Exception e) {
            log.warn("Site context for AI failed: {}", e.getMessage());
            siteContext = "";
        }
        boolean usedData = !relevant.isEmpty() || !siteContext.isBlank();

        boolean configured = aiEnabled && apiKey != null && !apiKey.isBlank() && !"not-configured".equals(apiKey);
        if (!configured) {
            return AIChatResponse.builder().reply(fallbackReply(message, relevant, siteContext)).usedPlatformData(usedData).build();
        }

        try {
            String reply = chatClient.prompt()
                    .user("CONTEXT (live marketplace data):\n" + buildContext(relevant)
                            + "\n\nSITE CONTEXT:\n" + siteContext
                            + "\n\nCUSTOMER QUESTION:\n" + message)
                    .call()
                    .content();
            if (reply == null || reply.isBlank()) {
                reply = fallbackReply(message, relevant, siteContext);
            }
            return AIChatResponse.builder().reply(reply).usedPlatformData(usedData).build();
        } catch (Exception e) {
            log.warn("Spring AI call failed, using marketplace fallback: {}", e.getMessage());
            return AIChatResponse.builder().reply(fallbackReply(message, relevant, siteContext)).usedPlatformData(usedData).build();
        }
    }

    /** Keyword retrieval over active products; falls back to the freshest items for broad questions. */
    private List<Product> findRelevantProducts(String message) {
        String lower = message.toLowerCase(Locale.ROOT);
        List<String> words = java.util.Arrays.stream(lower.split("[^a-z0-9]+"))
                .filter(w -> w.length() > 2 && !STOP_WORDS.contains(w)).toList();

        List<Product> active = productRepository.findByStatus(ProductStatus.ACTIVE, PageRequest.of(0, 200)).getContent();
        List<Product> matches = active.stream()
                .filter(p -> {
                    String hay = (p.getName() + " " + p.getCategory().getName() + " " + p.getFarmer().getFarmName()
                            + " " + (p.getLocation() == null ? "" : p.getLocation())).toLowerCase(Locale.ROOT);
                    boolean wordHit = words.stream().anyMatch(w -> hay.contains(w) || (w.length() > 3 && hay.contains(stem(w))));
                    return wordHit || (lower.contains("organic") && p.isOrganic());
                })
                .sorted(Comparator.comparing(Product::getPrice))
                .limit(8)
                .toList();

        if (!matches.isEmpty()) return matches;
        boolean broad = lower.contains("recommend") || lower.contains("suggest") || lower.contains("popular")
                || lower.contains("fresh") || lower.contains("cheap") || lower.contains("what do you have");
        return broad ? active.stream().limit(6).toList() : List.of();
    }

    private String stem(String w) {
        return w.endsWith("s") ? w.substring(0, w.length() - 1) : w;
    }

    private String buildContext(List<Product> products) {
        if (products.isEmpty()) return "No specific matching products were found in the marketplace for this query.";
        StringBuilder sb = new StringBuilder();
        for (Product p : products) {
            sb.append("- ").append(p.getName())
                    .append(" | category: ").append(p.getCategory().getName())
                    .append(" | price: Rs.").append(p.getPrice()).append("/").append(p.getUnit())
                    .append(" | organic: ").append(p.isOrganic())
                    .append(" | farmer: ").append(p.getFarmer().getFarmName())
                    .append(" (").append(p.getFarmer().getVerificationStatus()).append(")")
                    .append(" | location: ").append(p.getLocation())
                    .append(" | harvested: ").append(p.getHarvestDate())
                    .append(" | expires: ").append(p.getExpiryDate())
                    .append(" | freshness: ").append(FreshnessCalculator.calculate(p.getHarvestDate(), p.getExpiryDate()))
                    .append(" | storage: ").append(p.getStorageMethod())
                    .append(" | stock: ").append(p.getAvailableStock()).append(" ").append(p.getUnit())
                    .append("\n");
        }
        return sb.toString();
    }

    /** Live data about farmers, catalogue, nearby farmers and the customer's orders, chosen by what the question is about. */
    private String buildSiteContext(Long customerId, String message) {
        String lower = message.toLowerCase(Locale.ROOT);
        StringBuilder sb = new StringBuilder();
        sb.append("SITE GUIDE:\n").append(SITE_GUIDE).append("\n");

        try {
            List<ProductGroupDTO> groups = productService.getProductGroups(null, null);
            sb.append("CATALOGUE (one line per product, all farmers combined):\n");
            groups.stream().limit(40).forEach(g -> sb.append("- ").append(g.getName())
                    .append(" | ").append(g.getFarmerCount()).append(" farmer(s)")
                    .append(" | Rs.").append(g.getMinPrice()).append(" to Rs.").append(g.getMaxPrice()).append("/").append(g.getUnit())
                    .append("\n"));
        } catch (Exception e) {
            log.debug("catalogue context skipped: {}", e.getMessage());
        }

        List<FarmerProfile> farmers = farmerProfileRepository.findAll().stream()
                .filter(f -> f.getVerificationStatus() == VerificationStatus.VERIFIED).limit(25).toList();
        sb.append("\nVERIFIED FARMERS:\n");
        farmers.forEach(f -> sb.append("- ").append(f.getFarmName())
                .append(" | ").append(f.getVillage() == null ? "" : f.getVillage()).append(", ")
                .append(f.getDistrict() == null ? "" : f.getDistrict()).append(", ")
                .append(f.getState() == null ? "" : f.getState())
                .append(" | rating: ").append(f.getAverageRating()).append("\n"));

        boolean wantsNearby = lower.contains("near") || lower.contains("close") || lower.contains("around") || lower.contains("distance");
        if (wantsNearby) {
            CustomerProfile cp = customerId == null ? null : customerProfileRepository.findById(customerId).orElse(null);
            if (cp == null || cp.getLatitude() == null || cp.getLongitude() == null) {
                sb.append("\nNEARBY FARMERS: the customer has not saved a location in their profile, so distances cannot be calculated. ")
                  .append("They can use the Nearby Farmers page with browser location, or add an address to their profile.\n");
            } else {
                sb.append("\nNEARBY FARMERS (within 50 km, closest first):\n");
                List<FarmerDTO> near = farmerService.getNearbyFarmers(cp.getLatitude(), cp.getLongitude(), 50.0, PageRequest.of(0, 8)).getContent();
                if (near.isEmpty()) sb.append("- none found within 50 km\n");
                near.forEach(f -> sb.append("- ").append(f.getFarmName()).append(" | ")
                        .append(f.getDistanceKm()).append(" km away | ").append(f.getVillage()).append(", ").append(f.getDistrict())
                        .append(" | products: ").append(f.getTotalProducts()).append("\n"));
            }
        }

        if (lower.contains("order") || lower.contains("deliver") || lower.contains("track")) {
            sb.append("\nTHIS CUSTOMER'S RECENT ORDERS:\n");
            try {
                List<Orders> orders = orderRepository.findByCustomerId(customerId,
                        PageRequest.of(0, 5, org.springframework.data.domain.Sort.by("id").descending())).getContent();
                if (orders.isEmpty()) sb.append("- no orders yet\n");
                orders.forEach(o -> sb.append("- order #").append(o.getId()).append(" | status: ").append(o.getStatus())
                        .append(" | total: Rs.").append(o.getTotalAmount()).append("\n"));
            } catch (Exception e) {
                sb.append("- could not load orders\n");
            }
        }
        return sb.toString();
    }

    private String fallbackReply(String message, List<Product> matches, String siteContext) {
        String lower = message.toLowerCase(Locale.ROOT);
        // Without an AI key the assistant still answers site questions straight from live data
        if (lower.contains("near") || lower.contains("close") || lower.contains("around")) {
            int i = siteContext.indexOf("NEARBY FARMERS");
            if (i >= 0) {
                String section = siteContext.substring(i);
                int end = section.indexOf("\n\n");
                return (end > 0 ? section.substring(0, end) : section).trim();
            }
        }
        if (lower.contains("farmer")) {
            int i = siteContext.indexOf("VERIFIED FARMERS:");
            int j = siteContext.indexOf("\n\n", i);
            if (i >= 0) return (j > 0 ? siteContext.substring(i, j) : siteContext.substring(i)).trim();
        }
        if (lower.contains("how") && (lower.contains("order") || lower.contains("chat") || lower.contains("notif") || lower.contains("use") || lower.contains("expire"))) {
            return "Here is how the site works:\n" + SITE_GUIDE;
        }
        if (lower.contains("order") || lower.contains("track")) {
            int i = siteContext.indexOf("THIS CUSTOMER'S RECENT ORDERS");
            if (i >= 0) return siteContext.substring(i).trim();
        }
        return fallbackReply(message, matches);
    }

    private String fallbackReply(String message, List<Product> matches) {
        if (matches.isEmpty()) {
            return "I couldn't find matching products for that right now. Try a product name like rice, turmeric or "
                    + "tomatoes, or browse the marketplace by category.";
        }
        StringBuilder sb = new StringBuilder("Here is what I found in the marketplace (cheapest first):\n\n");
        for (Product p : matches.subList(0, Math.min(5, matches.size()))) {
            sb.append("• ").append(p.getName()).append(" - \u20b9").append(p.getPrice()).append("/").append(p.getUnit())
                    .append(" from ").append(p.getFarmer().getFarmName())
                    .append(p.isOrganic() ? " (organic)" : "")
                    .append(", ").append(FreshnessCalculator.calculate(p.getHarvestDate(), p.getExpiryDate())
                            .name().replace('_', ' ').toLowerCase(Locale.ROOT))
                    .append("\n");
        }
        return sb.toString().trim();
    }
}
