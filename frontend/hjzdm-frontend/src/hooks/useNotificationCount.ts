// 自定义Hook：统一处理通知计数逻辑
import { useState, useEffect } from 'react';
import { notificationApi } from '../services/api';

interface UseNotificationCountReturn {
  notificationCount: number;
  refreshNotificationCount: () => Promise<void>;
}

/**
 * 通知计数Hook
 * 统一处理通知的获取和计数逻辑，避免重复代码
 */
export const useNotificationCount = (): UseNotificationCountReturn => {
  const [notificationCount, setNotificationCount] = useState(0);

  /**
   * 刷新通知计数
   * 获取未读通知数量并更新状态
   * 移除复杂的时间戳判断逻辑，直接显示未读通知数量
   */
  const refreshNotificationCount = async () => {
    try {
      const notiRes = await notificationApi.getMyNotifications();
      if (notiRes?.data?.code === 200) {
        const notiList = notiRes?.data?.data || [];
        const unreadList = notiList.filter((n: { isRead: number }) => n.isRead === 0);
        
        // 直接使用未读通知数量，不进行额外的时间戳判断
        const notiCount = unreadList.length;
        
        // 通知计数を更新
        
        setNotificationCount(notiCount);
      } else {
        // 通知リスト取得失敗
        setNotificationCount(0);
      }
    } catch (notiError) {
      // 通知取得エラー
      setNotificationCount(0);
    }
  };

  // 组件挂载时自动刷新一次
  useEffect(() => {
    refreshNotificationCount();
  }, []);

  return {
    notificationCount,
    refreshNotificationCount
  };
};