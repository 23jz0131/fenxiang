package com.wray.hjzdm;

import com.wray.hjzdm.mapper.GoodsMapper;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@MapperScan("com.wray.hjzdm.mapper")

public class HjzdmApplication {

    public static void main(String[] args) {
        SpringApplication.run(HjzdmApplication.class, args);
    }



}
