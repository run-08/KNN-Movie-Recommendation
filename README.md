# Spring Boot Reactive Microservices & AI Backend Guide

A practical backend architecture and implementation reference built around **Java 21/25**, **Spring Boot**, **Spring WebFlux**, **Spring Cloud**, **Spring Security**, **Resilience4j**, and **Spring AI**—designed for non-blocking I/O, service discovery, resilience, and AI/RAG workflows.

---

## 1. Core Tech Stack

* **Runtime & Language:** Java 21 / Java 25 (Streams, `Collectors`, `Optional`, `Collections`, concurrent/reactive pipelines)
* **Web & Reactive Layer:** Spring Boot, Spring WebFlux (Netty, `Mono`, `Flux`, `FilePart`, `DataBufferUtils`, `WebClient`)
* **Service Mesh & Cloud:** Spring Cloud Gateway, Netflix Eureka, Docker, Kubernetes, Nginx, AWS (`EC2`, `S3`, `Elastic Beanstalk`)
* **Security:** Spring Security (single one-day JWT token, OAuth, encryption)
* **Resilience:** Resilience4j (circuit breakers, retries, rate limiters, timeouts)
* **AI & Vector Stores:** Spring AI (`ChatClient`, `MessageChatMemoryAdvisor`, Model Context Protocol / MCP, RAG pipelines with `TokenTextSplitter`, Gemini embeddings, Qdrant, ChromaDB)
* **Databases & Messaging:** MySQL (including `MEDIUMBLOB` storage with manually assigned IDs), PostgreSQL, MongoDB Atlas, Redis, Apache Kafka

---

## 2. Recommended Project Structure

```text
spring-boot-backend/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/arunt/backend/
    │   │   ├── BackendApplication.java
    │   │   ├── config/
    │   │   │   ├── CorsConfig.java
    │   │   │   ├── SecurityConfig.java
    │   │   │   └── WebClientConfig.java
    │   │   ├── controller/
    │   │   │   ├── HealthController.java
    │   │   │   └── AiWorkflowController.java
    │   │   ├── service/
    │   │   │   ├── CoreDomainService.java
    │   │   │   └── RagAndPromptService.java
    │   │   ├── repository/
    │   │   │   └── DomainRepository.java
    │   │   ├── security/
    │   │   │   └── SingleDayJwtFilter.java
    │   │   └── model/
    │   │       ├── RequestDto.java
    │   │       └── ResponseDto.java
    │   └── resources/
    │       └── application.yml
    └── test/
        └── java/com/arunt/backend/
            └── BackendApplicationTests.java