package com.freshfarm.orbit.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.freshfarm.orbit.dto.response.GroupPriceComparisonDTO;
import com.freshfarm.orbit.dto.response.PriceInsightDTO;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.service.PriceInsightService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;

/**
 * AI price comparison: farmer price vs the market.
 *
 * Two independent signals are combined:
 *  - platform data: what other farmers on FreshFarm Orbit charge for the same product (exact, from the database)
 *  - market estimate: a typical Indian retail range asked from the OpenAI model through Spring AI.
 *    The model has no live mandi feed, so this is clearly labelled as an estimate in the response.
 *
 * Without an API key (AI_ENABLED=false) the service still works and compares against platform data only.
 */
@Slf4j
@Service
@Transactional(readOnly = true)
public class PriceInsightServiceImpl implements PriceInsightService {

    private static final String SYSTEM_PROMPT = """
            You are a price analyst for Indian agricultural produce. Given a product, unit and region,
            estimate the typical current OPEN-MARKET RETAIL price range in Indian rupees per the given unit.
            Reply with ONLY a JSON object and nothing else, in this exact shape:
            {"min": <number>, "max": <number>, "basis": "<short phrase, e.g. typical retail price in Telangana>"}
            Use realistic whole numbers. If you cannot estimate, reply {"min": null, "max": null, "basis": "unknown"}.
            """;

    private final ProductRepository productRepository;
    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;
    private final boolean aiEnabled;
    private final String apiKey;

    public PriceInsightServiceImpl(ProductRepository productRepository,
                                   ChatClient.Builder chatClientBuilder,
                                   ObjectMapper objectMapper,
                                   @Value("${app.ai.enabled:false}") boolean aiEnabled,
                                   @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.productRepository = productRepository;
        this.chatClient = chatClientBuilder.defaultSystem(SYSTEM_PROMPT).build();
        this.objectMapper = objectMapper;
        this.aiEnabled = aiEnabled;
        this.apiKey = apiKey;
    }

    @Override
    public GroupPriceComparisonDTO compareGroup(String groupKey, String location) {
        String key = ProductServiceImpl.groupKeyOf(groupKey);
        List<Product> members = productRepository
                .search(null, null, null, null, null, PageRequest.of(0, 1000)).getContent().stream()
                .filter(p -> ProductServiceImpl.groupKeyOf(p.getName()).equals(key))
                .toList();
        if (members.isEmpty()) {
            throw new com.freshfarm.orbit.exception.ResourceNotFoundException("No listings found for " + groupKey);
        }

        // Compare like with like: use the most common unit (kg, litre, ...)
        String unit = members.stream().map(Product::getUnit).filter(java.util.Objects::nonNull)
                .collect(java.util.stream.Collectors.groupingBy(u -> u, java.util.stream.Collectors.counting()))
                .entrySet().stream().max(java.util.Map.Entry.comparingByValue())
                .map(java.util.Map.Entry::getKey).orElse("kg");
        List<Product> same = members.stream().filter(p -> unit.equalsIgnoreCase(p.getUnit())).toList();

        BigDecimal sum = same.stream().map(Product::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal avg = sum.divide(BigDecimal.valueOf(same.size()), 2, RoundingMode.HALF_UP);

        String displayName = members.get(0).getName();
        MarketEstimate market = estimateMarket(displayName, unit, location);
        BigDecimal reference = market != null
                ? market.min().add(market.max()).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP)
                : avg;
        String source = market != null ? "AI_ESTIMATE" : "PLATFORM_DATA";

        List<GroupPriceComparisonDTO.Listing> rows = same.stream()
                .sorted(java.util.Comparator.comparing(Product::getPrice))
                .map(p -> {
                    double diff = reference.signum() == 0 ? 0.0
                            : Math.round(p.getPrice().subtract(reference).divide(reference, 4, RoundingMode.HALF_UP).doubleValue() * 1000.0) / 10.0;
                    return GroupPriceComparisonDTO.Listing.builder()
                            .productId(p.getId())
                            .farmName(p.getFarmer().getFarmName())
                            .farmerName(p.getFarmer().getUser().getName())
                            .location(p.getLocation())
                            .price(p.getPrice())
                            .organic(p.isOrganic())
                            .differencePercent(diff)
                            .verdict(diff < -10 ? "BELOW_MARKET" : diff > 10 ? "ABOVE_MARKET" : "FAIR")
                            .build();
                }).toList();

        return GroupPriceComparisonDTO.builder()
                .groupKey(key).name(titleOf(key)).unit(unit)
                .marketMin(market == null ? null : market.min())
                .marketMax(market == null ? null : market.max())
                .marketBasis(market == null ? null : market.basis())
                .source(source).disclaimer(disclaimer(source))
                .platformMin(same.stream().map(Product::getPrice).min(BigDecimal::compareTo).get())
                .platformMax(same.stream().map(Product::getPrice).max(BigDecimal::compareTo).get())
                .platformAvg(avg)
                .listings(rows)
                .build();
    }

    private static String titleOf(String key) {
        StringBuilder sb = new StringBuilder();
        for (String w : key.split(" ")) {
            if (w.isEmpty()) continue;
            if (sb.length() > 0) sb.append(' ');
            sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
        }
        return sb.toString();
    }

    @Override
    public PriceInsightDTO analyze(String productName, BigDecimal price, String unit, String location, Long excludeProductId) {
        String key = ProductServiceImpl.groupKeyOf(productName);
        List<BigDecimal> others = productRepository
                .search(null, null, null, null, null, PageRequest.of(0, 1000)).getContent().stream()
                .filter(p -> excludeProductId == null || !p.getId().equals(excludeProductId))
                .filter(p -> ProductServiceImpl.groupKeyOf(p.getName()).equals(key))
                .filter(p -> unit == null || unit.equalsIgnoreCase(p.getUnit()))
                .map(Product::getPrice)
                .toList();

        PriceInsightDTO.PriceInsightDTOBuilder dto = PriceInsightDTO.builder()
                .productName(productName).listedPrice(price).unit(unit)
                .platformListings(others.size());

        BigDecimal platformAvg = null;
        if (!others.isEmpty()) {
            BigDecimal sum = others.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
            platformAvg = sum.divide(BigDecimal.valueOf(others.size()), 2, RoundingMode.HALF_UP);
            dto.platformMin(others.stream().min(BigDecimal::compareTo).get())
               .platformMax(others.stream().max(BigDecimal::compareTo).get())
               .platformAvg(platformAvg);
        }

        MarketEstimate market = estimateMarket(productName, unit, location);
        BigDecimal reference = null;
        String source;
        if (market != null) {
            dto.marketMin(market.min()).marketMax(market.max()).marketBasis(market.basis());
            reference = market.min().add(market.max()).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
            source = "AI_ESTIMATE";
        } else {
            reference = platformAvg;
            source = "PLATFORM_DATA";
        }

        if (reference == null || reference.signum() == 0) {
            return dto.verdict("UNKNOWN").source(source)
                    .summary("Not enough data to compare yet. No other farmer lists this product and no market estimate is available.")
                    .disclaimer(disclaimer(source)).build();
        }

        double diff = price.subtract(reference).divide(reference, 4, RoundingMode.HALF_UP).doubleValue() * 100.0;
        diff = Math.round(diff * 10.0) / 10.0;
        String verdict = diff < -10 ? "BELOW_MARKET" : diff > 10 ? "ABOVE_MARKET" : "FAIR";
        String against = market != null ? "the estimated market price" : "the average of other farmers on the platform";
        String summary = switch (verdict) {
            case "BELOW_MARKET" -> String.format(Locale.ROOT, "Priced %.0f%% below %s (about \u20b9%s/%s).", Math.abs(diff), against, reference.setScale(0, RoundingMode.HALF_UP), unit);
            case "ABOVE_MARKET" -> String.format(Locale.ROOT, "Priced %.0f%% above %s (about \u20b9%s/%s).", diff, against, reference.setScale(0, RoundingMode.HALF_UP), unit);
            default -> String.format(Locale.ROOT, "In line with %s (about \u20b9%s/%s).", against, reference.setScale(0, RoundingMode.HALF_UP), unit);
        };

        return dto.verdict(verdict).differencePercent(diff).summary(summary)
                .source(source).disclaimer(disclaimer(source)).build();
    }

    private record MarketEstimate(BigDecimal min, BigDecimal max, String basis) {}

    private MarketEstimate estimateMarket(String productName, String unit, String location) {
        boolean configured = aiEnabled && apiKey != null && !apiKey.isBlank() && !"not-configured".equals(apiKey);
        if (!configured) return null;
        try {
            String raw = chatClient.prompt()
                    .user("Product: " + productName + "\nUnit: per " + unit + "\nRegion: "
                            + (location == null || location.isBlank() ? "India" : location))
                    .call().content();
            if (raw == null) return null;
            String json = raw.replaceAll("(?s)```json|```", "").trim();
            JsonNode node = objectMapper.readTree(json);
            if (!node.hasNonNull("min") || !node.hasNonNull("max")) return null;
            BigDecimal min = node.get("min").decimalValue();
            BigDecimal max = node.get("max").decimalValue();
            if (min.signum() <= 0 || max.compareTo(min) < 0) return null;
            return new MarketEstimate(min, max, node.path("basis").asText("Typical retail price"));
        } catch (Exception e) {
            log.warn("AI market price estimate failed, using platform data only: {}", e.getMessage());
            return null;
        }
    }

    private String disclaimer(String source) {
        return "AI_ESTIMATE".equals(source)
                ? "Market range is an AI estimate of typical retail prices, not a live mandi feed. Use it as guidance."
                : "Compared with other farmers on FreshFarm Orbit only. Enable the OpenAI key to add a market estimate.";
    }
}
