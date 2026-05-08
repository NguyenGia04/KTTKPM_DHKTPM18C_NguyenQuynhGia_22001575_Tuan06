package com.example.orderservice.controller;

import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Value("${user.service.url:http://localhost:8081}")
    private String userServiceUrl;

    @Value("${food.service.url:http://localhost:8082}")
    private String foodServiceUrl;

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody Order order) {
        // 1. Validate User
        try {
            restTemplate.getForEntity(userServiceUrl + "/users/" + order.getUserId(), Object.class);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid User ID");
        }

        // 2. Fetch Food Info & Calculate Total
        double total = 0;
        for (OrderItem item : order.getItems()) {
            try {
                Map<String, Object> food = restTemplate.getForObject(foodServiceUrl + "/foods/" + item.getFoodId(), Map.class);
                if (food != null) {
                    double price = (double) food.get("price");
                    item.setPrice(price);
                    total += price * item.getQuantity();
                }
            } catch (Exception e) {
                return ResponseEntity.badRequest().body("Invalid Food ID: " + item.getFoodId());
            }
        }

        order.setTotalAmount(total);
        order.setStatus("PENDING");
        return ResponseEntity.ok(orderRepository.save(order));
    }

    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUserId(@PathVariable Long userId) {
        return orderRepository.findByUserId(userId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
        return orderRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> statusMap) {
        return orderRepository.findById(id).map(order -> {
            order.setStatus(statusMap.get("status"));
            return ResponseEntity.ok(orderRepository.save(order));
        }).orElse(ResponseEntity.notFound().build());
    }
}
