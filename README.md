# Finance Data Processing and Access Control Backend

## 📌 Project Overview
This project is a robust backend system designed for a finance dashboard. It manages user roles, enforces strict access control, processes financial transactions, and serves aggregated summary data for an administrative dashboard. 

The application is built using a modern Java Spring Boot stack and demonstrates clear separation of concerns, secure data access, and domain-driven design principles.

## 🚀 Technology Stack
* **Language:** Java 17
* **Framework:** Spring Boot 3.x
* **Security:** Spring Security & BCrypt Password Encoding
* **Database:** PostgreSQL (with Spring Data JPA / Hibernate)
* **Validation:** Jakarta Bean Validation (Hibernate Validator)
* **Build Tool:** Maven

## 🎯 Alignment with Assignment Requirements

### 1. User and Role Management
The system includes a dedicated `User` entity that supports Role-Based Access Control (RBAC). Users are assigned specific roles (e.g., `ROLE_USER`, `ROLE_ADMIN`) upon creation, which dictate their permissions throughout the application.

### 2. Financial Records Management
The core financial data is handled via the `Transaction` entity, which tracks the amount, type (CREDIT, DEBIT, TRANSFER), and associated accounts. 
* **Supported Operations:** Create and Read operations. 
* *Note on Update/Delete:* See the "Assumptions & Tradeoffs" section below regarding financial record immutability.

### 3. Dashboard Summary APIs
The backend exposes an aggregated data endpoint (`/api/admin/stats`) specifically designed to populate a frontend dashboard. It calculates system-wide metrics on the fly using Stream APIs, including:
* Total registered users
* Total system liquidity (sum of all account balances)
* Count of active accounts
* Total transaction volume

### 4. Access Control Logic (Spring Security)
Access control is enforced at the framework level using **Spring Security**.
* **Admin Access (`/api/admin/**`):** Strictly restricted to users with the `ADMIN` role. Admins can view system-wide stats and account lists.
* **User Access (`/api/transactions/**`):** Accessible by standard users (and Admins) to interact with their own financial records and transaction history.
* **Public Access:** Login and Registration endpoints remain open for authentication.

### 5. Validation and Error Handling
The API strictly guards against invalid or incomplete data states using Jakarta Validation annotations. For example, `Transaction` objects require `@NotNull` amounts that must be `@Positive`. The system prevents the creation of financial records with negative amounts or missing routing data.

### 6. Data Persistence
Data is persisted in a **PostgreSQL** relational database. Spring Data JPA is used to abstract standard boilerplate queries, ensuring secure, parameterized interactions with the database to prevent SQL injection.

---

## 🏗️ Architecture & Structure
The application follows a standard layered architecture to ensure maintainability and testability:
* **Controllers (`/controller`):** Handles incoming HTTP requests, route security, and input validation.
* **Services (`/service`):** Contains the core business logic (e.g., enforcing transfer rules, calculating dashboard metrics).
* **Repositories (`/repository`):** Data access layer extending `JpaRepository`.
* **Models (`/model`):** JPA Entities representing the database schema.
* **Security (`/security`):** Contains the `SecurityConfig` and `CustomUserDetailsService` for authentication and RBAC.

---

## 🤔 Assumptions & Trade-offs

1.  **Transaction Immutability:** In this system, there are no endpoints provided to `UPDATE` or `DELETE` a `Transaction`. This is a deliberate domain-driven design choice. In real-world financial systems, transactions must be immutable for audit and compliance purposes. To reverse a transaction, a new compensating transaction should be created rather than modifying the historical ledger.
2.  **Stateless API:** For simplicity in this assessment, the API relies on basic authentication or token-based logic rather than complex stateful sessions. 
3.  **Database Strategy:** `spring.jpa.hibernate.ddl-auto=update` is used to allow the schema to generate automatically for rapid evaluation, though tools like Flyway/Liquibase would be preferred in a production environment.

---

## 🛠️ Setup and Installation

### Prerequisites
* Java 17 installed
* Maven installed
* PostgreSQL installed and running

### 1. Database Configuration
Ensure PostgreSQL is running and create a database for the application. Update the `src/main/resources/application.properties` file with your database credentials:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/bank_db
spring.datasource.username=postgress
spring.datasource.password=Atharva@3232
