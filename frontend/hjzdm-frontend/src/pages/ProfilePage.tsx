// ================================================
// 👤 个人资料页面组件
// 负责展示和管理用户的个人信息、功能统计等
// ================================================

// 📦 导入必要的React核心库
import React, { useState, useEffect } from 'react';
// 🔧 导入API服务模块
import { userApi, disclosureApi, notificationApi } from '../services/api';
// 🔄 导入路由导航钩子
import { useNavigate } from 'react-router-dom';
// 📡 导入WebSocket服务
import { useWebSocket } from '../services/websocketService';
// 🔔 导入通知计数Hook
import { useNotificationCount } from '../hooks/useNotificationCount';
// 🎨 导入页面样式
import './ProfilePage.css';

// ================================================
// 👤 个人资料页面主组件
// ================================================
const ProfilePage: React.FC = () => {
  // 🧭 路由导航钩子
  const navigate = useNavigate();

  // 👤 用户基本信息状态
  const [profile, setProfile] = useState<{ id: number; name: string; nickname?: string } | null>(null);
  
  // ❌ 错误信息状态
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // 📊 功能统计计数状态
  const [featureCounts, setFeatureCounts] = useState([
    { id: 4, name: 'マイ投稿', icon: '📢', count: 0 },  // 我的投稿
    { id: 5, name: '通知', icon: '🔔', count: 0 }       // 通知数量
  ]);

  // 🔔 使用统一的通知计数Hook
  const { notificationCount, refreshNotificationCount } = useNotificationCount();

  // 📡 使用WebSocket服务接收实时通知
  // 监听消息事件并相应地更新UI
  useWebSocket({
    onMessage: (message) => {
      if (message.type === 'notification') {
        // 收到新通知时刷新通知计数
        refreshNotificationCount();
      }
    },
    onOpen: () => {
      // WebSocket连接成功
    },
    onClose: (event) => {
      // WebSocket连接关闭
    },
    onError: (error) => {
      console.error('WebSocket error in profile:', error);
    },
    onNotification: (notification) => {
      // 收到实时通知时更新通知计数
      refreshNotificationCount();
    }
  });

  // 🔄 组件挂载时加载用户数据
  useEffect(() => {
    loadUserData();
  }, []);

  // 🔔 监听通知计数变化并更新功能统计
  useEffect(() => {
    setFeatureCounts(prev =>
      prev.map(item => {
        if (item.id === 5) return { ...item, count: notificationCount };
        return item;
      })
    );
  }, [notificationCount]);

  /**
   * 📥 加载用户数据
   * 获取用户基本信息、投稿统计和通知信息
   * 包含完善的错误处理和降级机制
   */
  const loadUserData = async () => {
    try {
      // 👤 获取用户基本信息
      const meRes = await userApi.getProfile();
      
      // 🛡️ 更严格的错误检查
      if (!meRes) {
        // 如果API调用失败，使用模拟数据作为降级方案
        console.warn('API调用失败，使用模拟データ');
        setProfile({
          id: 1,
          name: 'テストユーザー',
          nickname: 'テストニックネーム'
        });
        setErrorMsg('API接続エラーのため、テストデータを表示しています');
        return;
      }
      
      if (!meRes.data) {
        // 如果响应数据为空，使用模拟データ作为备选
        console.warn('APIレスポンスデータ为空、使用模拟データ');
        setProfile({
          id: 1,
          name: 'テストユーザー',
          nickname: 'テストニックネーム'
        });
        setErrorMsg('APIデータエラーのため、テストデータを表示しています');
        return;
      }
      
      // ✅ 检查多种可能的成功状态代码
      const successCodes = [200, 0, '200', '0'];
      const isSuccessful = successCodes.includes(meRes.data.code) || 
                          (meRes.data.code === undefined && meRes.data.data);
      
      if (!isSuccessful) {
        const errorMessage = meRes.data.message || meRes.data.msg || `APIエラー: ${meRes.data.code}`;
        // 即使API返回错误，也要显示降级数据
        console.warn('API返回エラー、使用する:', errorMessage);
        setProfile({
          id: 1,
          name: 'テストユーザー',
          nickname: 'テストニックネーム'
        });
        setErrorMsg(`APIエラー: ${errorMessage} (テストデータを表示)`);
        return;
      }

      const me = meRes.data.data;
      if (!me) {
        // 如果用户信息为空，使用默认数据
        console.warn('ユーザー情報が空、使用する');
        setProfile({
          id: 1,
          name: 'テストユーザー',
          nickname: 'テストニックネーム'
        });
        setErrorMsg('ユーザー情報が見つかりません。テストデータを表示しています');
        return;
      }

      setProfile({
        id: me.id,
        name: me.name || `ユーザー${me.id}`,
        nickname: me.nickname
      });
      
      // 移除編集表单初期化
      






      try {
        const tipRes = await disclosureApi.getMyDisclosure(1, 100);
        if (tipRes?.data?.code === 200) {
          const tipData = tipRes?.data?.data;
          const tipCount = Array.isArray(tipData) ? tipData.length : (tipData?.records?.length || 0);

          setFeatureCounts(prev =>
            prev.map(item =>
              item.id === 4 ? { ...item, count: tipCount } : item
            )
          );
        }
      } catch (tipError) {
        // 不表示投稿情報エラー、以免影響主フロー
      }

      // 通知计数はuseNotificationCount Hookで処理済み
    } catch (error: any) {
      // 検査エラータイプ並提供より正確なエラーメッセージ
      if (error.response) {
        // サーバーがエラーステータスコードを返した
        console.error('サーバーレスポンスエラー:', error.response.status, error.response.data);
        
        if (error.response.status === 401) {
          // 401エラーはJWTの期限切れが原因である可能性があるため、ページをリロードして新しいトークンを取得する
          setErrorMsg('ログイン情報の期限が切れています。ページを再読み込みします。');
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        } else if (error.response.status === 403) {
          setErrorMsg('アクセス権限がありません。');
        } else if (error.response.status === 405) {
          setErrorMsg('APIエンドポイントが利用できません。システム管理者に連絡してください。(405 Method Not Allowed)');
        } else if (error.response.status >= 500) {
          setErrorMsg('サーバーエラーが発生しました。しばらくしてから再度お試しください。');
        } else {
          const serverMessage = error.response.data?.message || error.response.data?.msg || 'データ取得に失敗しました';
          const displayMessage = serverMessage || `エラーが発生しました (${error.response.status})`;
          setErrorMsg(displayMessage);
        }
      } else if (error.request) {
        // リクエストは送信されたが、レスポンスは受け取られなかった
        console.error('ネットワークリクエスト無レスポンス:', error.request);
        setErrorMsg('ネットワーク接続エラー。インターネット接続を確認してください。');
      } else {
        // その他のエラー
        console.error('その他のエラー:', error.message);
        const errorMessage = error.message || '不明なエラー';
        setErrorMsg(`予期せぬエラーが発生しました: ${errorMessage}`);
      }
    }
  };

  /**
   * 機能カードクリックイベント処理
   * 機能IDに応じて適切なページにナビゲートする
   * @param id 機能カードID
   */
  const handleFeatureClick = async (id: number) => {
    switch (id) {
      case 4:
        // マイ投稿ページに移動
        navigate('/my-tip');
        break;
      case 5:
        try {
          // 通知を既読にするAPIを呼び出す
          await notificationApi.markAllAsRead();
          // 通知カウントを更新
          refreshNotificationCount();
          // 最終確認時間を更新
          localStorage.setItem('last_notification_check_time', Date.now().toString());
          // 通知ページに移動
          navigate('/notifications');
        } catch (error) {
          console.error('通知既読処理に失敗しました:', error);
          // エラー時もページ遷移は行う
          navigate('/notifications');
        }
        break;
      default:
        break;
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-layout">
        {/* 主要コンテンツエリア */}
        <div className="main-content">
          {/* ユーザーヘッダー情報 */}
          <div className="user-header">
            <div className="user-avatar-section">
              <div className="avatar-placeholder">
                <span className="avatar-initials">
                  {(profile?.nickname?.charAt(0) || profile?.name?.charAt(0) || 'U').toUpperCase()}
                </span>
              </div>
            </div>
            
            <div className="user-info-section">
              <div className="user-main-info">
                <h1 className="user-display-name">
                  {profile?.nickname || profile?.name || 'ユーザー'}
                </h1>
              </div>
              
              <div className="edit-action">
                {/* 移除編集ボタン */}
              </div>
            </div>
          </div>

          {/* 機能統計カード */}
          <div className="stats-section">
            {errorMsg && (
              <div className="error-alert">
                <span className="error-message">{errorMsg}</span>
                <button className="retry-btn" onClick={loadUserData}>
                  再読み込み
                </button>
              </div>
            )}
            
            <div className="stats-grid">
              {featureCounts.map(feature => (
                <div
                  key={feature.id}
                  className="stat-card"
                  onClick={() => handleFeatureClick(feature.id)}
                >
                  <div className="stat-icon-wrapper">
                    <span className="stat-icon">{feature.icon}</span>
                    {feature.id === 5 && feature.count > 0 && (
                      <span className="badge-notification">{feature.count}</span>
                    )}
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-name">{feature.name}</h3>
                    <div className="stat-value">{feature.count}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;