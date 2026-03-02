import React, { useState, useEffect } from 'react';

import './MyTipPage.css';
import { disclosureApi, commonApi } from '../services/api';

interface Disclosure {
  disclosureId: number;
  title: string;
  content: string;
  link: string;
  disclosurePrice: number;
  imgUrl?: string;
  createTime: string;
  status: number; // 0: Pending, 1: Approved, 2: Rejected
}

const MyTipPage: React.FC = () => {
  // ==================== 状态管理 ====================
  // 📊 投稿数量管理：存储用户的所有投稿数据
  const [disclosures, setDisclosures] = useState<Disclosure[]>([]);  
  
  // ⏳ 加载状态管理：控制数据显示和加载动画
  const [loading, setLoading] = useState(true);                      
  
  // 📝 表单显示状态：控制新规投稿表单的显示/隐藏
  const [showForm, setShowForm] = useState(false);                   
  
  // 🔍 展开状态管理：记录哪些投稿项目被展开查看详情
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  
  // ==================== 表单状态 ====================
  // 投稿表单数据状态管理
  const [formData, setFormData] = useState({
    title: '',        // 商品标题/名称
    content: '',      // 商品描述内容
    link: '',         // 商品购买链接
    price: '',        // 商品价格
    imgUrls: [] as string[]  // 图片URL数组（最多4张）
  });

  useEffect(() => {
    loadDisclosures();
  }, []);

  // 监听用户切换事件
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        loadDisclosures();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 定期检查用户状态
  useEffect(() => {
    const interval = setInterval(() => {
      const token = localStorage.getItem('token');
      if (!token) {
        // 用户已退出登录
        setDisclosures([]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  /**
   * 📥 投稿数量加载函数
   * 从后端API获取当前用户的投稿数据并更新状态
   * 实现数量统计和列表显示的核心逻辑
   */
  const loadDisclosures = async () => {
    try {
      // 开始加载，显示加载状态
      setLoading(true);
      
      // 调用API获取用户投稿数据（第1页，每页100条）
      const res = await disclosureApi.getMyDisclosure(1, 100);
      
      // 更新投稿列表状态，影响数量显示
      setDisclosures(res.data.data || []);
      
      // 记录加载成功的投稿数量
      console.log('成功加载投稿数量:', res.data.data?.length || 0);
      
    } catch (err) {
      // 错误处理：保持空数组状态
      console.error('加载投稿数据失败:', err);
      setDisclosures([]);
    } finally {
      // 无论成功失败都要结束加载状态
      setLoading(false);
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // ヘルパー関数：URLを短縮
  const shortenUrl = (url: string, maxLength: number = 50) => {
    if (url.length <= maxLength) return url;
    
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname;
      const path = urlObj.pathname;
      
      if (domain.length + path.length > maxLength) {
        return `${domain}${path.substring(0, maxLength - domain.length - 3)}...`;
      }
      return url;
    } catch {
      // 如果 URL 解析失败，直接截断
      return url.substring(0, maxLength) + '...';
    }
  };

  // ==================== 表单提交处理 ====================
  // 处理投稿表单提交，包含数据验证和API调用
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 前端数据验证
    if (formData.title.length > 200) {
        alert('商品名/タイトルは200文字以内で入力してください。');
        return;
    }
    if (formData.link.length > 2000) {
        alert('リンクURLが長すぎます（2000文字以内）。');
        return;
    }
    if (formData.content.length > 2000) {
        alert('説明/コメントは2000文字以内で入力してください。');
        return;
    }
    
    // 价格验证（0-1亿日元范围）
    const priceNum = Number(formData.price);
    if (isNaN(priceNum) || priceNum < 0 || priceNum > 100000000) {
        alert('価格は0〜1億円の範囲で入力してください。');
        return;
    }

    try {
      // 调用投稿API提交数据
      await disclosureApi.add({
        title: formData.title,                    // 商品标题
        content: formData.content,                // 商品描述
        link: formData.link,                      // 购买链接
        disclosurePrice: Number(formData.price),  // 价格（转换为数字）
        imgUrl: formData.imgUrls.join(',')        // 图片URL数组转为逗号分隔字符串
      });
      
      alert('投稿しました！審査をお待ちください。');
      setShowForm(false);  // 关闭表单
      // 重置表单数据
      setFormData({ title: '', content: '', link: '', price: '', imgUrls: [] });
      loadDisclosures();   // 重新加载投稿列表
    } catch (err) {
      alert('投稿に失敗しました。');
      console.error(err);
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 0: return '審査中';
      case 1: return '承認済';
      case 2: return '却下';
      default: return '不明';
    }
  };

  const getStatusClass = (status: number) => {
    switch (status) {
      case 0: return 'pending';
      case 1: return 'approved';
      case 2: return 'rejected';
      default: return '';
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!window.confirm('本当に削除しますか？この操作は取り消せません。')) {
      return;
    }
    try {
      await disclosureApi.delete(id);
      loadDisclosures();
    } catch (err) {
      console.error(err);
      alert('削除に失敗しました。');
    }
  };

  // ==================== 图片上传处理 ====================
  // 处理用户选择的图片文件上传
  const handleFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    // 检查图片数量限制（最多4张）
    if (formData.imgUrls.length + files.length > 4) {
        alert('画像は最大4枚までです');
        return;
    }

    const newUrls: string[] = [];

    // 逐个处理上传的图片文件
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        // 验证文件类型是否为图片
        if (!file.type.startsWith('image/')) {
            alert('画像ファイルを選択してください: ' + file.name);
            continue;
        }

        try {
            // 调用通用API上传文件
            const res = await commonApi.upload(file);
            if (res.data && res.data.code === 200) {
                // 上传成功，保存返回的图片URL
                newUrls.push(res.data.data);
            } else {
                alert('アップロード失敗: ' + file.name);
            }
        } catch (e) {
            console.error(e);
            alert('アップロードエラー: ' + file.name);
        }
    }

    // 更新表单状态，将新上传的图片URL添加到数组中
    setFormData(prev => ({ ...prev, imgUrls: [...prev.imgUrls, ...newUrls] }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
        ...prev,
        imgUrls: prev.imgUrls.filter((_, i) => i !== index)
    }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFileChange(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="tip-container">
      <div className="tip-layout">
        <div className="main-content">
          <div className="tip-header">
            <h1>マイ投稿 (投稿管理)</h1>
            <button className="submit-button" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'キャンセル' : '📝 新規投稿'}
            </button>
          </div>

          {showForm && (
            <div className="tip-form-section">
              <form onSubmit={handleSubmit} className="tip-form">
                <div className="form-group">
                  <label>商品名 / タイトル</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    placeholder="例: iPhone 15 Pro 256GB"
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>価格 (円)</label>
                  <input 
                    type="number" 
                    required 
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    placeholder="例: 150000"
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>商品リンク (URL)</label>
                  <input 
                    type="url" 
                    required 
                    value={formData.link} 
                    onChange={e => setFormData({...formData, link: e.target.value})}
                    placeholder="https://..."
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>画像 (最大4枚)</label>
                  <div 
                    className="image-uploader"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                  >
                    {/* プレビュー画像リスト */}
                    {formData.imgUrls.map((url, index) => (
                      <div key={index} className="upload-preview">
                        <img src={url} alt={`Uploaded ${index}`} />
                        <button 
                          type="button"
                          onClick={() => removeImage(index)}
                          className="remove-image-btn"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    {/* 追加ボタン (4枚未満の場合のみ表示) */}
                    {formData.imgUrls.length < 4 && (
                      <div 
                        className="add-image-btn"
                        onClick={() => document.getElementById('file-input')?.click()}
                      >
                        <span>+</span>
                        <span>
                          {formData.imgUrls.length === 0 ? '画像を追加' : '追加'}
                        </span>
                      </div>
                    )}

                    {/* 非表示のファイル入力 */}
                    <input 
                      id="file-input"
                      type="file" 
                      accept="image/*" 
                      multiple
                      style={{ display: 'none' }} 
                      onChange={(e) => handleFileChange(e.target.files)}
                    />
                  </div>
                  
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
                    ※ ドラッグ＆ドロップでも画像を追加できます
                  </div>
                </div>
                <div className="form-group">
                  <label>説明 / コメント</label>
                  <textarea 
                    required 
                    value={formData.content} 
                    onChange={e => setFormData({...formData, content: e.target.value})}
                    placeholder="お得な情報や詳細を記入してください..."
                    className="form-textarea"
                  />
                </div>
                <button type="submit" className="submit-btn">
                  📤 投稿する
                </button>
              </form>
            </div>
          )}
        
          <div className="tip-content">
            {/* 📊 投稿数量显示逻辑 */}
            {loading ? (
              // ⏳ 加载中状态：显示加载动画
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <span>読み込み中...</span>
              </div>
            ) : disclosures.length === 0 ? (
              // 🚫 无数据状态：显示空列表提示
              <div className="no-tips">投稿履歴がありません</div>
            ) : (
              // ✅ 有数据状态：显示实际投稿列表和数量
              <div className="tip-list">
                {/* 🔢 投稿数量：通过map循环渲染每个投稿项目 */}
                {disclosures.map((item) => (
                  <div key={item.disclosureId} className="tip-item">
                    <div className="tip-item-header">
                      <h3 className="tip-title" title={item.title}>{item.title || '無題'}</h3>
                      <span className={`status status-${getStatusClass(item.status)}`}>
                        {getStatusText(item.status)}
                      </span>
                    </div>
                    <div className="tip-content-preview">
                      <div className="tip-image-container">
                        {item.imgUrl ? (
                          <img src={item.imgUrl.split(',')[0]} alt={item.title} />
                        ) : (
                          <span>No Image</span>
                        )}
                      </div>
                      <div className="tip-details">
                        <div className="tip-price">¥{item.disclosurePrice.toLocaleString()}</div>
                        <div className="tip-link">
                          <a 
                            href={item.link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="link-text"
                            title={item.link}
                          >
                            {shortenUrl(item.link, 60)}
                          </a>
                        </div>
                      </div>
                    </div>
                    {!expandedItems.has(item.disclosureId) && (
                      <button
                        onClick={() => toggleExpand(item.disclosureId)}
                        className="expand-toggle-button"
                      >
                        🔍 詳細を表示
                      </button>
                    )}
                    {expandedItems.has(item.disclosureId) && (
                      <div className="expanded-content">
                        <div className="tip-content-full">
                          {item.content}
                        </div>
                        {item.imgUrl && item.imgUrl.split(',').length > 1 && (
                          <div>
                            <div className="additional-images-title">追加画像:</div>
                            <div className="additional-images-container">
                              {item.imgUrl.split(',').slice(1).map((img, idx) => (
                                <div key={idx} className="additional-image-item">
                                  <img src={img} alt={`${item.title}-extra-${idx}`} />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <button
                          onClick={() => toggleExpand(item.disclosureId)}
                          className="expand-toggle-button"
                        >
                          🔼 詳細を隠す
                        </button>
                      </div>
                    )}
                    <div className="tip-footer">
                      <span className="time">{new Date(item.createTime).toLocaleString()}</span>
                      <button 
                        onClick={(e) => handleDelete(e, item.disclosureId)} 
                        className="delete-btn"
                      >
                        🗑️ 削除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className="sidebar-content">
          
        </div>
      </div>
    </div>
  );
};

export default MyTipPage;