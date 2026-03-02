// ================================================
// 📢 通知控制器 - 处理用户通知相关API接口
// ================================================

package com.wray.hjzdm.controller;

// 📦 导入基础上下文工具类
import com.wray.hjzdm.common.BaseContext;
// 📦 导入统一响应结果类
import com.wray.hjzdm.common.Result;
// 📦 导入通知实体类
import com.wray.hjzdm.entity.Notification;
// 📦 导入通知服务接口
import com.wray.hjzdm.service.NotificationService;
// 📦 导入Swagger API文档注解
import io.swagger.annotations.Api;
// 📦 导入Spring框架注解
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

// 📦 导入Java集合框架
import java.util.List;
import java.util.Map;

/**
 * 📢 通知控制器类
 * 提供用户通知的增删改查功能
 * 包括：获取通知、标记已读、删除通知等操作
 */
@RestController
@RequestMapping("/notification")
@Api(value = "消息通知接口", tags = {"消息通知接口"})
public class NotificationController {

    /**
     * 🔧 自动注入通知服务层
     * 用于处理通知相关的业务逻辑
     */
    @Autowired
    private NotificationService notificationService;

    /**
     * 📥 获取当前用户的全部通知
     * 
     * API端点: GET /notification/my
     * 功能说明: 获取指定用户的所有通知信息，包括已读和未读通知
     * 权限要求: 需要用户登录状态
     * 
     * @return Result 包含通知列表的成功响应
     *         - 成功: {code: 200, data: [Notification对象列表]}
     *         - 失败: {code: 0, msg: "未登录"}
     * 
     * 使用场景:
     * - 个人页面显示通知数量
     * - 通知页面展示详细通知列表
     * - 实时更新未读通知计数
     */
    @GetMapping("/my")
    public Result getMyNotifications() {
        // 🆔 获取当前登录用户的ID
        Long userId = BaseContext.getCurrentId();
        
        // 🔐 检查用户是否已登录
        if (userId == null) {
            return Result.error("未登录");
        }
        
        // 📡 调用服务层获取用户的所有通知
        List<Notification> list = notificationService.getMyNotifications(userId);
        
        // ✅ 返回成功结果，包含通知列表
        return Result.success(list);
    }

    /**
     * ✅ 标记单个通知为已读
     * 
     * API端点: POST /notification/markAsRead
     * 功能说明: 将指定的通知标记为已读状态
     * 请求参数: {"notificationId": 通知ID}
     * 权限要求: 无需特殊权限，但需要有效的通知ID
     * 
     * @param payload 包含notificationId的请求体
     * @return Result 操作结果响应
     *         - 成功: {code: 200, msg: "标记已读成功"}
     *         - 失败: {code: 0, msg: "无效的通知ID" 或 "标记已读失败: 错误信息"}
     * 
     * 使用场景:
     * - 用户点击查看具体通知时自动标记为已读
     * - 手动标记重要通知为已读
     * - 批量操作中的单个标记
     */
    @PostMapping("/markAsRead")
    public Result markAsRead(@RequestBody Map<String, Object> payload) {
        // 🆔 解析并验证通知ID
        Long notificationId = null;
        try {
            Object idObj = payload.get("notificationId");
            // 🔢 支持数字类型ID
            if (idObj instanceof Number) {
                notificationId = ((Number) idObj).longValue();
            // 🔤 支持字符串类型ID
            } else if (idObj instanceof String) {
                notificationId = Long.parseLong((String) idObj);
            }
        } catch (Exception e) {
            return Result.error("无效的通知ID");
        }
        
        // 🚫 检查ID是否为空
        if (notificationId == null) {
            return Result.error("缺少通知ID");
        }
        
        // 📡 调用服务层标记通知为已读
        try {
            notificationService.markAsRead(notificationId);
            return Result.success("标记已读成功");
        } catch (Exception e) {
            return Result.error("标记已读失败: " + e.getMessage());
        }
    }

    /**
     * ✅ 标记当前用户所有通知为已读（POST方式）
     * 
     * API端点: POST /notification/markAllAsRead
     * 功能说明: 将当前用户的所有未读通知一次性标记为已读
     * 权限要求: 需要用户登录状态
     * 
     * @return Result 操作结果响应
     *         - 成功: {code: 200, msg: "全部标记已读成功"}
     *         - 失败: {code: 0, msg: "未登录" 或 "批量标记失败: 错误信息"}
     * 
     * 使用场景:
     * - 用户进入通知页面时自动标记所有通知为已读
     * - 管理员页面访问时的批量已读处理
     * - 用户手动点击"全部已读"按钮
     */
    @PostMapping("/markAllAsRead")
    public Result markAllAsRead() {
        // 🆔 获取当前登录用户ID
        Long userId = BaseContext.getCurrentId();
        
        // 🔐 检查用户登录状态
        if (userId == null) {
            return Result.error("未登录");
        }
        
        // 📡 调用服务层批量标记所有通知为已读
        try {
            notificationService.markAllAsRead(userId);
            return Result.success("全部标记已读成功");
        } catch (Exception e) {
            return Result.error("批量标记失败: " + e.getMessage());
        }
    }
    
    /**
     * ✅ 标记当前用户所有通知为已读（GET方式）
     * 
     * API端点: GET /notification/markAllAsRead
     * 功能说明: GET方法版本的批量已读接口，用于向后兼容
     * 权限要求: 需要用户登录状态
     * 
     * @return Result 操作结果响应
     *         - 成功: {code: 200, msg: "全部标记已读成功"}
     *         - 失败: {code: 0, msg: "未登录" 或 "批量标记失败: 错误信息"}
     * 
     * 注意事项:
     * - 此方法与POST版本功能相同
     * - 主要用于兼容旧版本前端调用
     * - 建议新开发优先使用POST版本
     */
    @GetMapping("/markAllAsRead")
    public Result markAllAsReadGet() {
        // 🆔 获取当前登录用户ID
        Long userId = BaseContext.getCurrentId();
        
        // 🔐 检查用户登录状态
        if (userId == null) {
            return Result.error("未登录");
        }
        
        // 📡 调用服务层批量标记所有通知为已读
        try {
            notificationService.markAllAsRead(userId);
            return Result.success("全部标记已读成功");
        } catch (Exception e) {
            return Result.error("批量标记失败: " + e.getMessage());
        }
    }
    
    /**
     * 🗑️ 删除指定通知
     * 
     * API端点: POST /notification/delete
     * 功能说明: 删除用户指定的通知，支持安全验证
     * 请求参数: {"notificationId": 通知ID}
     * 权限要求: 需要用户登录，并且只能删除自己的通知
     * 
     * @param payload 包含notificationId的请求体
     * @return Result 操作结果响应
     *         - 成功: {code: 200, msg: "删除成功"}
     *         - 失败: {code: 0, msg: "未登录" 或 "无效的通知ID" 或 "通知不存在" 或 "无权删除此通知" 或 "删除失败: 错误信息"}
     * 
     * 安全措施:
     * 1. 验证用户登录状态
     * 2. 验证通知ID的有效性
     * 3. 验证通知是否存在
     * 4. 验证通知归属权（防止越权删除）
     * 
     * 使用场景:
     * - 用户清理不需要的通知
     * - 删除过期或无关的通知
     * - 管理员清理系统通知
     */
    @PostMapping("/delete")
    public Result deleteNotification(@RequestBody Map<String, Object> payload) {
        // 🔐 获取当前登录用户ID
        Long userId = BaseContext.getCurrentId();
        
        // 🔐 检查用户登录状态
        if (userId == null) {
            return Result.error("未登录");
        }
        
        // 🆔 解析并验证通知ID
        Long notificationId = null;
        try {
            Object idObj = payload.get("notificationId");
            // 🔢 支持数字类型ID
            if (idObj instanceof Number) {
                notificationId = ((Number) idObj).longValue();
            // 🔤 支持字符串类型ID
            } else if (idObj instanceof String) {
                notificationId = Long.parseLong((String) idObj);
            }
        } catch (Exception e) {
            return Result.error("无效的通知ID");
        }
        
        // 🚫 检查ID是否为空
        if (notificationId == null) {
            return Result.error("缺少通知ID");
        }
        
        // 🔒 安全验证：检查通知是否属于当前用户
        Notification dbNotification = notificationService.getById(notificationId);
        
        // 🚫 验证通知是否存在
        if (dbNotification == null) {
            return Result.error("通知不存在");
        }
        
        // 🔒 验证通知归属权（防止越权删除）
        if (!dbNotification.getUserId().equals(userId)) {
            return Result.error("无权删除此通知");
        }
        
        // 📡 调用服务层删除通知
        try {
            notificationService.deleteNotification(notificationId);
            return Result.success("删除成功");
        } catch (Exception e) {
            return Result.error("删除失败: " + e.getMessage());
        }
    }
}
