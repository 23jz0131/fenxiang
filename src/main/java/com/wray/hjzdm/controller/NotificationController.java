package com.wray.hjzdm.controller;

import com.wray.hjzdm.common.BaseContext;
import com.wray.hjzdm.common.Result;
import com.wray.hjzdm.entity.Notification;
import com.wray.hjzdm.service.NotificationService;
import io.swagger.annotations.Api;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notification")
@Api(value = "消息通知接口", tags = {"消息通知接口"})
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/my")
    public Result getMyNotifications() {
        Long userId = BaseContext.getCurrentId();
        if (userId == null) {
            return Result.error("未登录");
        }
        List<Notification> list = notificationService.getMyNotifications(userId);
        return Result.success(list);
    }

    @PostMapping("/markAsRead")
    public Result markAsRead(@RequestBody Map<String, Object> payload) {
        Long notificationId = null;
        try {
            Object idObj = payload.get("notificationId");
            if (idObj instanceof Number) {
                notificationId = ((Number) idObj).longValue();
            } else if (idObj instanceof String) {
                notificationId = Long.parseLong((String) idObj);
            }
        } catch (Exception e) {
            return Result.error("无效的通知ID");
        }
        
        if (notificationId == null) {
            return Result.error("缺少通知ID");
        }
        
        try {
            notificationService.markAsRead(notificationId);
            return Result.success("标记已读成功");
        } catch (Exception e) {
            return Result.error("标记已读失败: " + e.getMessage());
        }
    }

    @PostMapping("/markAllAsRead")
    public Result markAllAsRead() {
        Long userId = BaseContext.getCurrentId();
        if (userId == null) {
            return Result.error("未登录");
        }
        try {
            notificationService.markAllAsRead(userId);
            return Result.success("全部标记已读成功");
        } catch (Exception e) {
            return Result.error("批量标记失败: " + e.getMessage());
        }
    }
    
    @PostMapping("/delete")
    public Result deleteNotification(@RequestBody Map<String, Object> payload) {
        Long userId = BaseContext.getCurrentId();
        if (userId == null) {
            return Result.error("未登录");
        }
        
        Long notificationId = null;
        try {
            Object idObj = payload.get("notificationId");
            if (idObj instanceof Number) {
                notificationId = ((Number) idObj).longValue();
            } else if (idObj instanceof String) {
                notificationId = Long.parseLong((String) idObj);
            }
        } catch (Exception e) {
            return Result.error("无效的通知ID");
        }
        
        if (notificationId == null) {
            return Result.error("缺少通知ID");
        }
        
        // 验证通知是否属于当前用户
        Notification dbNotification = notificationService.getById(notificationId);
        if (dbNotification == null) {
            return Result.error("通知不存在");
        }
        if (!dbNotification.getUserId().equals(userId)) {
            return Result.error("无权删除此通知");
        }
        
        try {
            notificationService.deleteNotification(notificationId);
            return Result.success("删除成功");
        } catch (Exception e) {
            return Result.error("删除失败: " + e.getMessage());
        }
    }
}
