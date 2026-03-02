// ================================================
// 🔐 JWT令牌用户拦截器
// 负责验证用户身份和权限控制的核心安全组件
// ================================================

package com.wray.hjzdm.config;

// 📦 导入基础上下文工具类
import com.wray.hjzdm.common.BaseContext;
// 📦 导入常量定义
import com.wray.hjzdm.common.Constants;
// 📦 导入JWT工具类
import com.wray.hjzdm.common.JwtUtil;
// 📦 导入JWT声明解析类
import io.jsonwebtoken.Claims;
// 📦 导入JWT过期异常处理
import io.jsonwebtoken.ExpiredJwtException;
// 📦 导入日志框架
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
// 📦 导入Spring框架注解
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
// 📦 导入Spring MVC处理器方法
import org.springframework.web.method.HandlerMethod;
// 📦 导入Spring MVC拦截器接口
import org.springframework.web.servlet.HandlerInterceptor;

// 📦 导入Servlet API
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 * 🔐 JWT令牌用户拦截器组件
 * 
 * 功能说明：
 * 1. 拦截所有需要认证的HTTP请求
 * 2. 验证JWT令牌的有效性和合法性
 * 3. 解析用户身份信息并设置到上下文
 * 4. 处理权限控制和安全管理
 * 5. 支持CORS预检请求的特殊处理
 * 
 * 安全特性：
 * - 自动处理JWT过期情况
 * - 管理员权限特殊验证
 * - 游客访问降级处理
 * - 完善的日志记录和错误处理
 */
@Component
public class JwtTokenUserInterceptor implements HandlerInterceptor {

    /**
     * 📝 日志记录器实例
     * 用于记录拦截器的运行状态和调试信息
     */
    private static final Logger LOGGER = LoggerFactory.getLogger(JwtTokenUserInterceptor.class);

    /**
     * 🔧 自动注入JWT配置属性
     * 包含密钥、令牌名称等配置信息
     */
    @Autowired
    private JwtProperties jwtProperties;

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {
        
        String uri = request.getRequestURI();
        // Debug log removed

        // Handle OPTIONS request for CORS
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            // Debug log removed
            return true;
        }

        // 1️⃣ 非 Controller 请求直接放行
        if (!(handler instanceof HandlerMethod)) {
            // Debug log removed
            return true;
        }

        // 2️⃣ 登录接口放行
        if (uri.contains("/user/localLogin") || uri.contains("/user/login")) {
            return true;
        }

        // 3️⃣ 从 header 中获取 token
        String authHeader = request.getHeader(jwtProperties.getUserTokenName());
        String token = null;
        
        // 处理 Bearer token 格式
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7); // 移除 "Bearer " 前缀
        } else {
            token = authHeader;
        }
        
        LOGGER.info("请求URI: {}, Token: {}", uri, token != null ? "[存在]" : "[不存在]");

        // ⭐⭐⭐ 管理者ユーザーの特別処理
        if (uri.contains("/notification/markAllAsRead")) {
            // 管理者のみ許可
            Long userId = BaseContext.getCurrentId();
            if (userId == null || userId != 1) {
                LOGGER.warn("管理者以外がmarkAllAsReadにアクセスを試みました。userId: {}", userId);
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("{\"code\":0,\"msg\":\"権限がありません\"}");
                return false;
            }
            return true;
        }

        // ⭐⭐⭐ 通常のJWT認証処理
        if (token == null || token.trim().isEmpty()) {
            LOGGER.info("游客访问：{}", uri);
            BaseContext.removeCurrentId(); // 確保清除用户上下文
            return true;
        }

        try {
            LOGGER.info("jwt校验开始: {}", uri);
            Claims claims = JwtUtil.parseJWT(jwtProperties.getUserSecretKey(), token);
            Long userId = Long.valueOf(claims.get(Constants.USER_ID).toString());
            BaseContext.setCurrentId(userId);
            LOGGER.info("JWT校验成功，当前用户id：{}", userId);
            
            // 将userId添加到请求属性中，供后续处理器使用
            request.setAttribute("userId", userId);
            
            return true;
        } catch (ExpiredJwtException ex) {
            LOGGER.warn("JWT 已过期: {}", ex.getMessage());
            BaseContext.removeCurrentId();
            request.removeAttribute("userId");
            // 过期的令牌也当作游客处理
            return true;
        } catch (Exception ex) {
            LOGGER.warn("JWT 校验失败: {}", ex.getMessage(), ex);
            // 简化处理：校验失败时作为游客访问
            LOGGER.info("JWT校验失败，降级为游客访问: {}", uri);
            // 清除可能存在的用户上下文
            BaseContext.removeCurrentId();
            request.removeAttribute("userId");
            return true;
        }
    }
}

