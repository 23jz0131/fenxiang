import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationApi } from '../services/api';
import { useWebSocket } from '../services/websocketService'; // WebSocketフックをインポート

interface Notification {
  id: number;
  title: string;
  content: string;
  isRead: number;
  createTime: string;
}

const NotificationPage: React.FC = () => {
  const navigate = useNavigate();
  const [list, setList] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // WebSocketを使用してリアルタイム通知を受信
  useWebSocket({
    onMessage: (message) => {
      if (message.type === 'notification') {
        // 新しい通知を受け取ったときにリストを更新
        load();
      }
    },
    onOpen: () => {
      // WebSocket接続成功
    },
    onClose: (event) => {
      // WebSocket切断
    },
    onError: (error) => {
      console.error('WebSocket error:', error);
    },
    onNotification: (notification) => {
      // リアルタイム通知を受け取ったときにリストを更新
      load();
    }
  });

  const load = async () => {
    try {
      setLoading(true);
      console.log('开始加载通知列表');
      const res = await notificationApi.getMyNotifications();
      
      // 检查API响应
      console.log('通知列表API响应:', res);
      if (res?.data?.code === 200) {
        setList(res.data?.data || []);
        console.log('成功加载通知列表，数量:', res.data?.data?.length || 0);
      } else {
        throw new Error(res?.data?.message || '获取通知列表失败');
      }
    } catch (e: any) {
      console.error('加载通知列表失败:', e);
      setList([]); // 设置为空数组而不是保持原状态
      const errorMessage = e.response?.data?.message || e.message || '未知错误';
      alert(`获取通知列表失败: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRead = async (id: number) => {
    // 保存原始状态用于回滚
    const originalList = [...list];
    
    // 楽観的更新
    setList(prev => prev.map(it => it.id === id ? { ...it, isRead: 1 } : it));
    
    try {
      console.log('尝试标记通知为已读，通知ID:', id);
      const response = await notificationApi.markAsRead(id);
      
      // 检查API响应
      console.log('API响应:', response);
      if (response?.data?.code !== 200) {
        throw new Error(response?.data?.message || '标记已读失败');
      }
      
      // 通知标记成功
      console.log('通知标记为已读成功');
    } catch (e: any) {
      console.error('标记通知为已读失败:', e);
      // 回滚到原始状态
      setList(originalList);
      const errorMessage = e.response?.data?.message || e.message || '未知错误';
      alert(`通知标记失败: ${errorMessage}`);
    }
  };

  const handleReadAll = async () => {
    // 保存原始状态用于回滚
    const originalList = [...list];
    
    // 楽観的更新
    setList(prev => prev.map(it => ({ ...it, isRead: 1 })));
    
    try {
      console.log('尝试标记所有通知为已读');
      const response = await notificationApi.markAllAsRead();
      
      // 检查API响应
      console.log('API响应:', response);
      if (response?.data?.code !== 200) {
        throw new Error(response?.data?.message || '全部标记已读失败');
      }
      
      // 全ての通知を既読に設定
      console.log('所有通知标记为已读成功');
      alert('所有通知已标记为已读');
    } catch (e: any) {
      console.error('标记所有通知为已读失败:', e);
      // 回滚到原始状态
      setList(originalList);
      const errorMessage = e.response?.data?.message || e.message || '未知错误';
      alert(`批量标记失败: ${errorMessage}`);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('この通知を削除してもよろしいですか？')) {
      // 保存原始状态用于回滚
      const originalList = [...list];
      
      try {
        console.log('尝试删除通知，通知ID:', id);
        const response = await notificationApi.deleteNotification(id);
        
        // 检查API响应
        console.log('删除通知API响应:', response);
        if (response?.data?.code !== 200) {
          throw new Error(response?.data?.message || '删除通知失败');
        }
        
        // 更新通知列表
        setList(prev => prev.filter(it => it.id !== id));
        // 通知削除成功
        console.log('通知删除成功');
        alert('通知已删除');
      } catch (e: any) {
        console.error('删除通知失败:', e);
        // 回滚到原始状态
        setList(originalList);
        const errorMessage = e.response?.data?.message || e.message || '未知错误';
        alert(`通知删除失败: ${errorMessage}`);
      }
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '20px auto', padding: 20, background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid #eee', paddingBottom: 10 }}>
        <h2 style={{ margin: 0 }}>メッセージ通知</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <button 
            onClick={handleReadAll} 
            style={{ padding: '6px 12px', background: '#fff', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer' }}
          >
            全て既読にする
          </button>
          <button 
            onClick={() => navigate(-1)} 
            style={{ padding: '6px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer' }}
          >
            戻る
          </button>
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 20 }}>Loading...</div> : (
        <div>
          {list.length === 0 && <div style={{ textAlign: 'center', color: '#999', padding: 40 }}>通知はありません</div>}
          {list.map(item => (
            <div 
              key={item.id} 
              onClick={() => item.isRead === 0 && handleRead(item.id)}
              style={{ 
                padding: '15px', 
                borderBottom: '1px solid #eee', 
                background: item.isRead === 0 ? '#e6f7ff' : '#fff',
                cursor: item.isRead === 0 ? 'pointer' : 'default',
                transition: 'background 0.3s',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ fontWeight: 'bold', color: '#333' }}>
                  {item.isRead === 0 && <span style={{ color: '#1890ff', marginRight: 6 }}>●</span>}
                  {item.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 12, color: '#999' }}>
                    {new Date(item.createTime).toLocaleString()}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent triggering the parent click handler
                      handleDelete(item.id);
                    }}
                    style={{
                      padding: '4px 8px',
                      background: '#f5f5f5',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    削除
                  </button>
                </div>
              </div>
              <div style={{ color: '#666', fontSize: 14, lineHeight: 1.5 }}>
                {item.content}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationPage;