package com.customer; // package = Folder - com.customer - Must match folder src/main/java/com/customer
import org.springframework.boot.SpringApplication; // SpringApplication - To run Spring Boot app
import org.springframework.boot.autoconfigure.SpringBootApplication; // SpringBootApplication - Annotation to mark main class
import org.springframework.context.annotation.Bean; // Bean - To create object - For RestTemplate
import org.springframework.web.client.RestTemplate; // RestTemplate - To call Python ML Service from Java - Like axios in React, requests in Python - Java calls Python via RestTemplate
@SpringBootApplication // @SpringBootApplication = This is main Spring Boot app - It will scan all files in com.customer
public class CustomerApp { // CustomerApp = Main class - Name must match file name CustomerApp.java
    public static void main(String[] args) { // main = Entry - Java starts from here - Like if __name__ in Python
        SpringApplication.run(CustomerApp.class, args); // run = Start Spring Boot server on port 8080
    }
    @Bean // @Bean = Create RestTemplate object - Spring will manage it - So Controller can use it to call Python
    public RestTemplate restTemplate() { // restTemplate function - Returns RestTemplate
        return new RestTemplate(); // new RestTemplate = Create object to call Python ML Service - http://localhost:8000
    }
}
