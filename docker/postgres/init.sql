-- Database-per-service (ADR-0010): each service owns its own database and migrations.
-- A "_test" twin exists for each so automated tests never touch dev data.
CREATE DATABASE mendwell_identity;
CREATE DATABASE mendwell_customer;
CREATE DATABASE mendwell_repair;
CREATE DATABASE mendwell_inventory;
CREATE DATABASE mendwell_media;

CREATE DATABASE mendwell_identity_test;
CREATE DATABASE mendwell_customer_test;
CREATE DATABASE mendwell_repair_test;
CREATE DATABASE mendwell_inventory_test;
CREATE DATABASE mendwell_media_test;
