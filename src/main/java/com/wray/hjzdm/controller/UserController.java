package com.wray.hjzdm.controller;

import com.wray.hjzdm.common.BaseContext;
import com.wray.hjzdm.common.Constants;
import com.wray.hjzdm.common.JwtUtil;
import com.wray.hjzdm.common.Result;
import com.wray.hjzdm.config.JwtProperties;
import com.wray.hjzdm.dto.UserLoginDTO;
import com.wray.hjzdm.dto.UserRegisterDTO;
import com.wray.hjzdm.entity.User;
import com.wray.hjzdm.service.UserService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.Map;

/**
 * 用户管理控制器
 * 处理用户相关的所有RESTful API请求
 * 包括登录、注册、个人信息管理等功能
 */
@Api(tags = "用户接口")
@RestController
@RequestMapping("/user")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    /**
     * 用户服务接口
     */
    @Autowired
    private UserService userService;

    /**
     * JWT配置属性
     */
    @Autowired
    private JwtProperties jwtProperties;

    // 浏览历史功能已移除

    /**
     * 用户名或邮箱登录接口
     * 支持用户名和手机号两种方式登录
     *
     * @param dto 登录数据传输对象，包含用户名/手机号和密码
     * @return Result 返回登录结果，包含用户信息和JWT令牌
     */
    @PostMapping("/login")
    @ApiOperation("用户名或邮箱登录")
    public Result<?> login(@RequestBody UserLoginDTO dto) {
        User user = userService.login(dto);

        // 生成JWT令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put(Constants.USER_ID, user.getId());
        String token = JwtUtil.createJWT(
                jwtProperties.getUserSecretKey(),
                jwtProperties.getUserTtl(),
                claims);

        // 构建返回对象
        Map<String, Object> loginVO = new HashMap<>();
        loginVO.put("id", user.getId());
        loginVO.put("openid", user.getOpenid());
        loginVO.put("token", token);

        return Result.success(loginVO);
    }

    /**
     * 用户注册接口
     * 新用户注册功能，验证用户名唯一性和密码强度
     *
     * @param dto 注册数据传输对象，包含用户名、密码等信息
     * @return Result 返回注册结果，包含新创建的用户信息
     */
    @PostMapping("/register")
    @ApiOperation("用户注册")
    public Result<?> register(@RequestBody UserRegisterDTO dto) {
        User user = userService.register(dto);
        return Result.success(user);
    }

    /**
     * 获取当前登录用户信息接口
     * 通过JWT令牌解析获取当前用户的完整信息
     *
     * @param request HTTP请求对象，用于获取JWT上下文
     * @return Result 返回当前用户信息
     */
    @PostMapping("/me")
    @ApiOperation("获取当前用户信息")
    public Result<?> getMe(HttpServletRequest request) {
        // 从BaseContext获取用户ID
        Long userId = BaseContext.getCurrentId();

        log.info("获取用户信息请求，用户ID: {}", userId);

        if (userId == null) {
            log.warn("用户未登录或JWT验证失败");
            return Result.error("未登录");
        }

        User user = userService.getUserProfile(userId);
        if (user == null) {
            log.warn("用户不存在，用户ID: {}", userId);
            return Result.error("用户不存在");
        }

        log.info("成功获取用户信息，用户ID: {}, 用户名: {}", userId, user.getName());

        return Result.success(user);
    }

}