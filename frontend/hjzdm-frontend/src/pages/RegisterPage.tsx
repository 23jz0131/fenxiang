// ================================================
// 📝 注册页面组件 - 新用户账户创建
// ================================================

// 📦 导入必要的React核心库
import React, { useState } from 'react';
// 🔄 导入路由相关组件
import { useNavigate, Link } from 'react-router-dom';
// 🔧 导入用户API服务
import { userApi } from '../services/api';
// 🎨 导入页面样式
import './RegisterPage.css';

// 🌐 API基础URL配置
const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

// ================================================
// 📊 注册表单数据接口
// ================================================
interface RegisterFormData {
  username: string;      // 用户名
  email: string;         // 邮箱地址
  password: string;      // 登录密码
  confirmPassword: string; // 确认密码
}

// ================================================
// 📝 注册页面主组件
// ================================================
const RegisterPage: React.FC = () => {
  // 📝 表单数据状态管理
  const [formData, setFormData] = useState<RegisterFormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  // ❌ 错误信息状态
  const [error, setError] = useState<string | null>(null);
  
  // ✅ 成功信息状态
  const [success, setSuccess] = useState<string | null>(null);
  
  // ⏳ 加载状态
  const [loading, setLoading] = useState(false);
  
  // 🧭 路由导航钩子
  const navigate = useNavigate();

  // ================================================
  // 📝 表单输入处理函数
  // 实时更新表单数据并清除提示信息
  // ================================================
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // 更新对应的表单字段
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // 用户开始输入时清除提示信息
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  // ================================================
  // ✅ 表单验证函数
  // 验证用户输入是否符合要求
  // ================================================
  const validateForm = (): boolean => {
    // 🔐 密码一致性验证
    if (formData.password !== formData.confirmPassword) {
      setError('パスワードが一致しません。');
      return false;
    }
    
    // 🔒 密码长度验证
    if (formData.password.length < 6) {
      setError('パスワードは6文字以上である必要があります。');
      return false;
    }
    
    // 📧 邮箱格式验证
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('有効なメールアドレスを入力してください。');
      return false;
    }
    
    return true;
  };

  // ================================================
  // 📤 注册提交处理函数
  // 验证并处理用户注册逻辑
  // ================================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 先进行表单验证
    if (!validateForm()) {
      return;
    }
    
    // 设置加载状态并清除提示信息
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // 📡 调用后端注册API接口
      const response = await userApi.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });

      if (response.data && response.data.code === 200) {
        setSuccess('登録が完了しました！ログインしてください。');
        // 重置表单
        setFormData({
          username: '',
          email: '',
          password: '',
          confirmPassword: ''
        });
        // 3秒後にホームページにリダイレクト
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else {
        // 応答からエラーメッセージを取得しようとする
        const errorMessage = response.data?.message || response.data?.msg || '登録に失敗しました。再試行してください。';
        setError(errorMessage);
      }
    } catch (err: any) {
      // 处理不同的错误情况
      if (err.response) {
        // 服务器响应错误
        switch (err.response.status) {
          case 400:
            setError(err.response.data?.message || '登録情報に誤りがあります。');
            break;
          case 409:
            setError('このユーザー名またはメールアドレスは既に使用されています。');
            break;
          case 500:
            setError('サーバーエラーが発生しました。後ほど再試行してください。');
            break;
          default:
            setError(err.response.data?.message || '登録に失敗しました。再試行してください。');
        }
      } else if (err.request) {
        // 网络错误
        setError(`ネットワーク接続に失敗しました。バックエンド(${apiBaseUrl})が起動しているか確認してください。`);
      } else {
        // 其他错误
        setError('登録中にエラーが発生しました。再試行してください。');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <h2>新規登録</h2>
        
        {error && <div className="error-message">⚠️ {error}</div>}
        {success && <div className="success-message">✅ {success}</div>}
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="username">ユーザー名</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="ユーザー名を入力"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="メールアドレスを入力"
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
              placeholder="パスワードを入力（6文字以上）"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">パスワード（確認）</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="パスワードを再入力"
              required
              className="form-input"
            />
          </div>
          
          <button 
            type="submit" 
            className="register-button"
            disabled={loading}
          >
            {loading ? '登録中...' : '新規登録'}
          </button>
        </form>
        
        <div className="register-footer">
          <p>すでにアカウントをお持ちですか？ <Link to="/login" className="link">ログイン</Link></p>
          <Link to="/" className="link">トップページへ戻る</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;