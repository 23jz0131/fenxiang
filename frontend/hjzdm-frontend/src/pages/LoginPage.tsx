// ================================================
// 🔐 登录页面组件 - 用户身份验证入口
// ================================================

// 📦 导入必要的React核心库
import React, { useState } from 'react';
// 🔄 导入路由相关组件
import { useNavigate, Link } from 'react-router-dom';
// 🔧 导入用户API服务
import { userApi } from '../services/api';
// 🎨 导入页面样式
import './LoginPage.css';

// 🌐 API基础URL配置
const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

// ================================================
// 📊 登录表单数据接口
// ================================================
interface LoginFormData {
  username: string; // 用户名或邮箱地址
  password: string; // 登录密码
}

// ================================================
// 🔐 登录页面主组件
// ================================================
const LoginPage: React.FC = () => {
  // 📝 表单数据状态管理
  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: ''
  });
  
  // ❌ 错误信息状态
  const [error, setError] = useState<string | null>(null);
  
  // ⏳ 加载状态
  const [loading, setLoading] = useState(false);
  
  // 🧭 路由导航钩子
  const navigate = useNavigate();

  // ================================================
  // 📝 表单输入处理函数
  // 实时更新表单数据并清除错误信息
  // ================================================
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // 更新对应的表单字段
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // 用户开始输入时清除之前的错误信息
    if (error) setError(null);
  };

  // ================================================
  // 🔐 登录提交处理函数
  // 验证用户凭据并处理登录逻辑
  // ================================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 设置加载状态并清除错误
    setLoading(true);
    setError(null);

    try {
      // 📡 调用后端登录API接口
      const response = await userApi.login({
        username: formData.username,
        password: formData.password
      });

      // ✅ 验证API响应
      if (response.data && response.data.code === 200) {
        // 登录成功处理
        const token = response.data.token || response.data.data?.token;
        if (token) {
          // 保存JWT Token到本地存储
          localStorage.setItem('token', token);
        }
        // 跳转到首页
        navigate('/');
      } else {
        // 处理API返回的错误信息
        const errorMessage = response.data?.message || response.data?.msg || 'ログインに失敗しました。再試行してください。';
        setError(errorMessage);
      }
    } catch (err: any) {
      // 🛡️ 处理各种错误情况
      if (err.response) {
        // 服务器响应错误
        switch (err.response.status) {
          case 401:
            setError('ユーザー名またはパスワードが間違っています。');
            break;
          case 404:
            setError('ユーザーが存在しません。');
            break;
          case 500:
            setError('サーバーエラーが発生しました。後ほど再試行してください。');
            break;
          default:
            setError(err.response.data?.message || 'ログインに失敗しました。再試行してください。');
        }
      } else if (err.request) {
        // 网络连接错误
        setError(`ネットワーク接続に失敗しました。バックエンド(${apiBaseUrl})が起動しているか確認してください。`);
      } else {
        // 其他未知错误
        setError('ログイン中にエラーが発生しました。再試行してください。');
      }
    } finally {
      // 重置加载状态
      setLoading(false);
    }
  };

  // ================================================
  // 🎨 页面渲染部分
  // ================================================
  return (
    <div className="login-page">
      <div className="login-container">
        <h2>ログイン</h2>
        
        {/* 错误信息显示 */}
        {error && <div className="error-message">{error}</div>}
        
        {/* 登录表单 */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">ユーザー名またはメールアドレス</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="ユーザー名またはメールアドレスを入力"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">パスワード</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="パスワードを入力"
              required
              className="form-input"
            />
          </div>
          
          {/* 登录按钮 */}
          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>
        
        {/* 页面底部链接 */}
        <div className="login-footer">
          <p>アカウントをお持ちでないですか？ <Link to="/register" className="link">新規登録</Link></p>
          <Link to="/" className="link">トップページへ戻る</Link>
        </div>
      </div>
    </div>
  );
};

// 导出登录页面组件
export default LoginPage;
