-- =====================================================================
-- FreshFarm Orbit - MySQL Schema
-- =====================================================================
-- NOTE: In normal development, Hibernate (spring.jpa.hibernate.ddl-auto=update)
-- will create/update this schema automatically from the JPA entities the
-- first time the backend runs against an empty `freshfarm_orbit` database.
-- This file is provided for reference, manual setup, or DB-first workflows.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS freshfarm_orbit CHARACTER SET utf8mb4;
USE freshfarm_orbit;

-- ---------------------------------------------------------------------
-- USERS & PROFILES
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN','FARMER','CUSTOMER') NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NULL,
    image_base64 LONGTEXT NOT NULL,
    content_type VARCHAR(50) NOT NULL,
    file_name VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    INDEX idx_images_product (product_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS farmer_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    farm_name VARCHAR(255) NOT NULL,
    farm_address VARCHAR(500),
    village VARCHAR(120),
    district VARCHAR(120),
    state VARCHAR(120),
    pincode VARCHAR(20),
    latitude DOUBLE,
    longitude DOUBLE,
    farming_type ENUM('ORGANIC','NATURAL','CONVENTIONAL','MIXED'),
    description VARCHAR(2000),
    verification_status ENUM('PENDING','VERIFIED','REJECTED','SUSPENDED') NOT NULL DEFAULT 'PENDING',
    verification_info VARCHAR(2000),
    profile_image_id BIGINT,
    average_rating DOUBLE DEFAULT 0,
    verified_at DATETIME,
    CONSTRAINT fk_farmer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_farmer_image FOREIGN KEY (profile_image_id) REFERENCES product_images(id),
    INDEX idx_farmer_status (verification_status),
    INDEX idx_farmer_location (latitude, longitude)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customer_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    address VARCHAR(500),
    city VARCHAR(120),
    state VARCHAR(120),
    pincode VARCHAR(20),
    latitude DOUBLE,
    longitude DOUBLE,
    profile_image_id BIGINT,
    CONSTRAINT fk_customer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_customer_image FOREIGN KEY (profile_image_id) REFERENCES product_images(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- CATALOG
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS product_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(500),
    active BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farmer_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(3000),
    price DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    min_order_quantity DOUBLE DEFAULT 1,
    available_stock DOUBLE NOT NULL,
    cultivation_date DATE,
    harvest_date DATE,
    expiry_date DATE,
    storage_method VARCHAR(120),
    farming_method VARCHAR(120),
    is_organic BOOLEAN DEFAULT FALSE,
    location VARCHAR(255),
    latitude DOUBLE,
    longitude DOUBLE,
    status ENUM('ACTIVE','INACTIVE','OUT_OF_STOCK','REMOVED') DEFAULT 'ACTIVE',
    view_count BIGINT DEFAULT 0,
    order_count BIGINT DEFAULT 0,
    average_rating DOUBLE DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_product_farmer FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES product_categories(id),
    INDEX idx_product_status (status),
    INDEX idx_product_category (category_id),
    INDEX idx_product_location (latitude, longitude),
    FULLTEXT INDEX ft_product_name (name)
) ENGINE=InnoDB;

ALTER TABLE product_images
    ADD CONSTRAINT fk_image_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;

-- ---------------------------------------------------------------------
-- CART / WISHLIST
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity DOUBLE NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_cart_customer_product (customer_id, product_id),
    CONSTRAINT fk_cart_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wishlist_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_wishlist_customer_product (customer_id, product_id),
    CONSTRAINT fk_wishlist_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- ORDERS
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    farmer_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_address VARCHAR(1000),
    status ENUM('PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED') DEFAULT 'PENDING',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles(id),
    CONSTRAINT fk_order_farmer FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id),
    INDEX idx_order_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_name_snapshot VARCHAR(255),
    quantity DOUBLE NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    line_total DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_orderitem_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_orderitem_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- REVIEWS
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    rating INT NOT NULL,
    review_text VARCHAR(2000),
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_review_order_product (order_id, product_id),
    CONSTRAINT fk_review_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles(id),
    CONSTRAINT fk_review_product FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT fk_review_order FOREIGN KEY (order_id) REFERENCES orders(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- CHAT
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    farmer_id BIGINT NOT NULL,
    product_id BIGINT,
    created_at DATETIME NOT NULL,
    last_message_at DATETIME,
    UNIQUE KEY uq_conversation_pair (customer_id, farmer_id),
    CONSTRAINT fk_conv_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles(id),
    CONSTRAINT fk_conv_farmer FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id),
    CONSTRAINT fk_conv_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    content VARCHAR(3000) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_msg_conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id),
    INDEX idx_msg_conversation (conversation_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- NOTIFICATIONS
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type ENUM('ORDER_PLACED','ORDER_CONFIRMED','ORDER_SHIPPED','ORDER_DELIVERED','ORDER_CANCELLED',
              'NEW_MESSAGE','LOW_STOCK','NEW_ORDER','VERIFICATION_RESULT','NEW_FARMER_REGISTRATION',
              'PRODUCT_REPORTED','GENERAL') NOT NULL,
    message VARCHAR(1000) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    reference_id BIGINT,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notification_user (user_id, is_read)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- PRODUCT REPORTS
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS product_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    reported_by BIGINT NOT NULL,
    reason ENUM('INCORRECT_INFORMATION','SUSPICIOUS_QUALITY','INCORRECT_PRICE',
                'MISLEADING_IMAGE','EXPIRED_PRODUCT','OTHER') NOT NULL,
    details VARCHAR(1000),
    status ENUM('OPEN','UNDER_REVIEW','RESOLVED','DISMISSED') DEFAULT 'OPEN',
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_report_product FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT fk_report_user FOREIGN KEY (reported_by) REFERENCES users(id)
) ENGINE=InnoDB;
