package com.example.foodservice.config;

import com.example.foodservice.entity.Food;
import com.example.foodservice.repository.FoodRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(FoodRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(Arrays.asList(
                    new Food(null, "Bún Đậu Mắm Tôm", 35000, "Đặc sản Hà Nội", "https://api.dicebear.com/7.x/initials/svg?seed=BD"),
                    new Food(null, "Phở Bò", 45000, "Phở truyền thống", "https://api.dicebear.com/7.x/initials/svg?seed=PB"),
                    new Food(null, "Cơm Tấm", 30000, "Cơm tấm Sài Gòn", "https://api.dicebear.com/7.x/initials/svg?seed=CT"),
                    new Food(null, "Bánh Mì", 15000, "Bánh mì Việt Nam", "https://api.dicebear.com/7.x/initials/svg?seed=BM")
                ));
            }
        };
    }
}
