// ================================================
// 🎯 头部组件 - 网站导航和用户认证
// ================================================

// 📦 导入必要的React核心库
import React, { useState, useEffect } from 'react';
// 🔄 导入路由相关组件
import { Link, useNavigate, useLocation } from 'react-router-dom';
// 🔧 导入用户API服务
import { userApi } from '../services/api';
// 🎨 导入样式文件
import './Header.css';

// ================================================
// 🏠 头部主组件
// ================================================
const Header: React.FC = () => {
  // 🧭 路由导航和位置钩子
  const navigate = useNavigate();
  const location = useLocation();
  
  // 📦 用户状态管理
  const [isLoggedIn, setIsLoggedIn] = useState(false);     // 登录状态
  const [username, setUsername] = useState('');            // 用户名
  const [displayName, setDisplayName] = useState('');      // 显示名称
  const [isAdmin, setIsAdmin] = useState(false);          // 管理员权限

  // ================================================
  // 📍 页面类型判断 - 用于条件渲染
  // ================================================
  const isComparePage = location.pathname === '/compare';           // 比价页面
  const isHomePage = location.pathname === '/';                     // 首页
  const isAdminPage = location.pathname.includes('/admin');         // 管理页面
  const isProfilePage = location.pathname.includes('/profile');     // 个人页面
  const isLoginPage = location.pathname === '/login' || location.pathname === '/register';  // 登录注册页
  const isCommunityPage = location.pathname === '/community';       // 社区页面
  const isRegisterPage = location.pathname === '/register';         // 注册页面

  // ================================================
  // 🔐 同步用户认证状态
  // 从localStorage读取token并解析用户信息
  // ================================================
  const syncAuthState = () => {
    // 从本地存储获取JWT token
    const token = localStorage.getItem('token');
    
    // 如果没有token，设置为未登录状态
    if (!token) {
      setIsLoggedIn(false);
      setUsername('');
      setDisplayName('');
      setIsAdmin(false);
      return;
    }

    // 设置登录状态
    setIsLoggedIn(true);

    try {
      // 🔍 验证JWT token格式（必须是3个部分）
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) {
        throw new Error('Invalid token format');
      }
      
      // 🔓 解析JWT payload部分获取用户信息
      const payload = JSON.parse(atob(tokenParts[1]));
      const userId = payload?.userId;
      setUsername(userId ? `user${userId}` : 'ユーザー');

      // 👑 检查管理员权限（多种判断方式）
      const adminStatus = payload?.userId === 1 || 
                         payload?.sub === 'admin' || 
                         payload?.username === 'admin' || 
                         payload?.name === 'admin';
      setIsAdmin(adminStatus);
      
      // 👤 获取用户详细信息以显示昵称
      fetchUserProfile();
    } catch (error) {
      console.error('JWT token parsing error:', error);
      // ❌ 清除无效的token
      localStorage.removeItem('token');
      setIsLoggedIn(false);
      setUsername('ユーザー');
      setDisplayName('ユーザー');
      setIsAdmin(false);
    }
  };

  // ================================================
  // 👤 获取用户详细信息
  // 从API获取用户资料以显示个性化信息
  // ================================================
  const fetchUserProfile = async () => {
    try {
      // 📡 调用API获取用户资料
      const response = await userApi.getProfile();
      
      if (response.data.code === 200 && response.data.data) {
        const userProfile = response.data.data;
        // 🎯 优先显示昵称，其次显示姓名，最后显示用户名
        const displayNameToShow = userProfile.nickname || userProfile.name || username;
        setDisplayName(displayNameToShow);
      } else {
        // 如果API调用失败，使用现有用户名
        setDisplayName(username);
      }
    } catch (error) {
      console.error('ユーザー情報の取得に失敗:', error);
      // 出错时使用默认用户名
      setDisplayName(username);
    }
  };

  // ================================================
  // 🔄 页面路径变化时同步认证状态
  // 确保路由切换时用户状态保持最新
  // ================================================
  useEffect(() => {
    syncAuthState();
  }, [location.pathname]);

  // ================================================
  // 📦 监听localStorage变化
  // 当其他标签页登录/登出时，同步更新当前页面状态
  // ================================================
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      // 当token发生变化时，重新同步认证状态
      if (e.key === 'token') {
        syncAuthState();
      }
    };

    // 添加存储事件监听器
    window.addEventListener('storage', handleStorageChange);
    // 组件卸载时移除监听器
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ================================================
  // ⏰ 定期检查token有效性
  // 每30秒检查一次token是否过期，确保用户会话有效
  // ================================================
  useEffect(() => {
    // 未登录时不执行检查
    if (!isLoggedIn) return;
    
    const interval = setInterval(() => {
      const currentToken = localStorage.getItem('token');
      
      // 如果token不存在，同步状态
      if (!currentToken) {
        syncAuthState();
        return;
      }
      
      try {
        // 验证token格式
        const tokenParts = currentToken.split('.');
        if (tokenParts.length !== 3) {
          throw new Error('Invalid token format');
        }
        
        // 🔍 检查token过期时间
        const payload = JSON.parse(atob(tokenParts[1]));
        const exp = payload.exp;  // 过期时间戳
        
        // 如果已过期，清除token并同步状态
        if (exp && Date.now() >= exp * 1000) {
          localStorage.removeItem('token');
          syncAuthState();
        }
      } catch (error) {
        console.error('Token validation error:', error);
        // 验证失败时清除token
        localStorage.removeItem('token');
        syncAuthState();
      }
    }, 30000); // 每30秒检查一次

    // 组件卸载时清除定时器
    return () => clearInterval(interval);
  }, [isLoggedIn]);

  // ================================================
  // 🔚 用户登出处理
  // 清除认证信息并跳转到首页
  // ================================================
  const handleLogout = () => {
    // 🧹 清除本地存储的认证信息
    localStorage.removeItem('token');
    
    // 🔻 重置所有用户状态
    setIsLoggedIn(false);
    setUsername('');
    setDisplayName('');
    setIsAdmin(false);
    
    // 🏠 跳转到首页
    navigate('/');
  };

  // ================================================
  // 🔍 搜索处理函数
  // 处理头部搜索表单提交，跳转到比价页面
  // ================================================
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 📥 获取表单数据
    const formData = new FormData(e.target as HTMLFormElement);
    const query = formData.get('query')?.toString();
    
    if (query) {
      // 🎯 跳转到比价页面并传递搜索参数
      navigate(`/compare?query=${encodeURIComponent(query)}`);
    }
  };

  // ================================================
  // 🎨 页面渲染部分
  // ================================================
  return (
    <header className="header">
      {/* 顶部导航区域 */}
      <div className="header-top">
        {/* Logo区域 */}
        <div className="logo">
          <Link to="/">惠購価格比較</Link>
        </div>
        {/* 主导航菜单 */}
        <nav className="nav">
          <Link to="/">ホーム</Link>
          <Link to="/compare">価格比較</Link>
          <Link to="/community">みんなの投稿</Link>

          {/* 管理员专用链接（红色显示） */}
          {isAdmin && <Link to="/admin/disclosures" style={{ color: '#ff4d4f' }}>投稿審査</Link>}
          <Link to={isLoggedIn ? '/profile' : '/login'}>マイページ</Link>
        </nav>
        {/* 用户操作区域 */}
        <div className="user-actions">
          {isLoggedIn ? (
            // 已登录用户显示
            <>
              <span className="user-name">{displayName || username}</span>
              <button onClick={handleLogout} className="logout-button">
                ログアウト
              </button>
            </>
          ) : (
            // 未登录用户显示登录注册链接
            <>
              <Link to="/login" className="auth-link auth-primary">ログイン</Link>
              <Link to="/register" className="auth-link">新規登録</Link>
            </>
          )}
        </div>
      </div>
      
      {/* 条件渲染搜索栏（不在特定页面显示） */}
      {!isComparePage && !isHomePage && !isAdminPage && !isProfilePage && !isLoginPage && !isCommunityPage && !isRegisterPage && (
        <div className="header-search">
          <form onSubmit={handleSearch}>
            <input 
              type="text" 
              name="query" 
              placeholder="商品を検索..." 
              className="search-input"
            />
            <button type="submit" className="search-button">検索</button>
          </form>
        </div>
      )}
    </header>
  );
};

// 导出头部组件
export default Header;