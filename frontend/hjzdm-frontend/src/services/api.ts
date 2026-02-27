// ================================================
// 🌐 API服务模块 - HTTP通信核心
// 封装所有前后端交互接口，提供统一的认证和错误处理
// ================================================

// 📦 导入axios HTTP客户端
import axios from 'axios';

// ================================================
// 🎯 API基础配置函数
// 根据环境配置返回相应的API地址
// ================================================

/**
 * 获取API基础URL
 * @returns {string} API基础URL
 */
const getApiBaseUrl = () => {
  // 🎯 优先使用环境变量配置的API地址，开发环境下通过代理转发
  return process.env.REACT_APP_API_BASE_URL || '';
};

// 🔧 API基础URL配置
// 强制通过Create React App开发服务器代理，确保路由一致性
const apiBaseUrl = ''; // 空字符串表示使用相对路径，通过代理转发

// ================================================
// 🚀 Axios客户端实例配置
// 统一配置HTTP请求参数和行为
// ================================================
const apiClient = axios.create({
  baseURL: apiBaseUrl,           // API基础地址（通过代理转发）
  timeout: 30000,               // 请求超时时间30秒
  headers: {
    'Content-Type': 'application/json',  // 默认JSON请求头
  },
});

// ================================================
// 🛡️ 请求拦截器 - 自动认证处理
// 在每个请求发送前自动添加JWT Token
// ================================================
apiClient.interceptors.request.use(
  (config) => {
    // 🔐 从本地存储获取JWT认证令牌
    const token = localStorage.getItem('token');
    if (token) {
      // 🎯 在Authorization头中添加Bearer Token
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // ❌ 请求配置错误处理
    return Promise.reject(error);
  }
);

// ================================================
// 📡 响应拦截器 - 统一错误处理
// 处理API响应和各种错误情况
// ================================================
apiClient.interceptors.response.use(
  (response) => {
    // ✅ 直接返回成功的响应数据
    return response;
  },
  (error) => {
    // ❌ 统一处理响应错误
    return Promise.reject(error);
  }
);

// ================================================
// 👤 用户相关API接口
// 处理用户注册、登录、个人信息等操作
// ================================================
export const userApi = {
  // 📋 获取当前用户资料
  getProfile: () => {
    return apiClient.post('/user/me');
  },
  
  // 📊 获取用户统计数据
  getMetrics: () => {
    return apiClient.post('/user/metrics');
  },
  
  // 📝 用户注册
  register: (userData: { username: string; email: string; password: string; confirmPassword: string }) => {
    return apiClient.post('/user/register', userData);
  },
  
  // 🔐 用户登录
  login: (loginData: { username: string; password: string }) => {
    return apiClient.post('/user/login', loginData);
  },
  
  // 📖 获取浏览历史记录（GET方式分页）
  getHistory: (pageNum: number, pageSize: number) => {
    return apiClient.get(`/user/browse-history?pageNum=${pageNum}&pageSize=${pageSize}`);
  },
  
  // 🔍 查询浏览历史记录（POST方式）
  queryHistory: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/user/queryHistory', queryData);
  },
  
  // ➕ 添加浏览历史记录
  addHistory: (goodsId: number) => {
    return apiClient.post('/user/addHistory', { goodsId });
  },
  
  // 🧹 清空所有浏览历史
  clearHistory: () => {
    return apiClient.post('/user/clearHistory');
  },
  
  // ❌ 删除指定商品的浏览历史
  deleteHistory: (goodsId: number) => {
    return apiClient.post('/user/deleteHistory', { goodsId }, {
      params: { goodsId }
    });
  }
};

// ================================================
// 🛍️ 商品相关API接口
// 处理商品搜索、比价、详情等核心功能
// ================================================
export const goodsApi = {
  /**
   * 🔍 搜索商品
   * @param query - 搜索关键词
   * @param attrFilters - 属性筛选条件（可选）
   * @param catId - 分类ID（可选）
   * @returns Promise<ApiResponse>
   */
  searchGoods: (query: string, attrFilters?: Record<string, string>, catId?: number) => {
    return apiClient.post('/goods/search', { query, attrFilters, catId });
  },

  /**
   * 💰 商品比价搜索
   * @param query - 搜索关键词
   * @returns Promise<ApiResponse>
   */
  compareGoods: (query: string) => {
    return apiClient.post('/goods/compare', { query });
  },

  /**
   * 🔎 按名称精确搜索商品
   * @param query - 商品名称
   * @returns Promise<ApiResponse>
   */
  searchGoodsByName: (query: string) => {
    return apiClient.get(`/goods/searchByName?query=${encodeURIComponent(query)}`);
  },

  /**
   * 📄 获取商品详细信息
   * @param goodsId - 商品ID
   * @returns Promise<ApiResponse>
   */
  getGoodsDetail: (goodsId: number) => {
    return apiClient.get(`/goods/detail?goodsId=${goodsId}`);
  },

  /**
   * 👥 获取喜欢该商品的用户列表
   * @param goodsId - 商品ID
   * @returns Promise<ApiResponse>
   */
  getGoodsLikeUsers: (goodsId: number) => {
    return apiClient.get(`/goods/likeUsers?goodsId=${goodsId}`);
  },

  /**
   * マイ商品を検索
   * @param queryData - 検索パラメータ
   * @returns Promise<ApiResponse>
   */
  getMyGoods: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/goods/myGoods', queryData);
  },

  /**
   * お気に入り商品を検索
   * @param queryData - 検索パラメータ
   * @returns Promise<ApiResponse>
   */
  getMyCollect: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/goods/myCollect', queryData);
  },

  /**
   * 商品を削除
   * @param goodsId - 商品ID
   * @returns Promise<ApiResponse>
   */
  deleteGoods: (goodsId: number) => {
    return apiClient.delete(`/goods/delete?goodsId=${goodsId}`);
  },
  
  /**
   * 📄 商品分页搜索
   * @param query - 搜索关键词
   * @param attrFilters - 属性筛选条件
   * @param catId - 分类ID
   * @param pageNum - 页码
   * @param pageSize - 每页大小
   * @param minPrice - 最低价格
   * @param maxPrice - 最高价格
   * @param platforms - 平台筛选
   * @returns Promise<ApiResponse>
   */
  getGoodsPage: (
    query: string, 
    attrFilters: Record<string, string> | undefined, 
    catId: number | undefined, 
    pageNum: number, 
    pageSize: number,
    minPrice?: number,
    maxPrice?: number,
    platforms?: string[] | number[]
  ) => {
    // 🔄 处理平台参数类型转换
    const platformValues = platforms ? 
      platforms.map(p => typeof p === 'number' ? p.toString() : p) : 
      undefined;
    
    return apiClient.post('/goods/page', {
      query,
      attrFilters,
      catId,
      pageNum,
      pageSize,
      minPrice,
      maxPrice,
      platforms: platformValues
    });
  }
};

// ================================================
// 📢 投稿相关API接口
// 处理用户投稿、审核、管理等功能
// ================================================
export const disclosureApi = {
  // 📤 提交投稿
  submit: (data: { title: string; content: string; images?: string[]; categoryId?: number }) => {
    return apiClient.post('/disclosure/submit', data);
  },
  
  // 📋 查询我的投稿列表
  queryMyList: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/disclosure/queryMyList', queryData);
  },
  
  // ❤️ 查询我的收藏投稿
  queryMyCollection: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/disclosure/queryMyCollection', queryData);
  },
  
  // ➕ 收藏投稿
  collect: (disclosureId: number) => {
    return apiClient.post('/disclosure/collect', { disclosureId });
  },
  
  // ➖ 取消收藏投稿
  cancelCollect: (disclosureId: number) => {
    return apiClient.post('/disclosure/cancelCollect', { disclosureId });
  },
  
  // 📄 获取投稿详情
  getDetail: (disclosureId: number) => {
    return apiClient.get(`/disclosure/detail?disclosureId=${disclosureId}`);
  },
  
  // ❌ 删除投稿
  delete: (disclosureId: number) => {
    return apiClient.post('/disclosure/delete', { disclosureId });
  },
  
  // 審査待ち投稿を取得
  getPendingDisclosure: (pageNum: number, pageSize: number) => {
    return apiClient.get(`/disclosure/pending?pageNum=${pageNum}&pageSize=${pageSize}`);
  },
  
  // 審査待ち投稿リストを検索（POSTメソッド）
  queryPendingList: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/disclosure/queryPendingList', queryData);
  },
  
  // 公開投稿を取得
  getPublicDisclosure: (pageNum: number, pageSize: number) => {
    return apiClient.get(`/disclosure/public?pageNum=${pageNum}&pageSize=${pageSize}`);
  },
  
  // 公開投稿リストを検索（POSTメソッド）
  queryPublicList: (queryData: { pageNum: number; pageSize: number }) => {
    return apiClient.post('/disclosure/queryPublicList', queryData);
  },
  
  // 投稿を審査
  review: (disclosureId: number, status: 'approved' | 'rejected', reason?: string) => {
    return apiClient.post('/disclosure/review', { disclosureId, status, reason });
  },
  
  // 審査操作（別名）
  audit: (disclosureId: number, status: 'approved' | 'rejected' | 1 | 2) => {
    // ステータス値を直接渡し、バックエンドで型変換を処理
    return apiClient.post('/disclosure/audit', { disclosureId, status: status });
  },
  
  // マイ投稿を取得
  getMyDisclosure: (pageNum: number, pageSize: number) => {
    return apiClient.get(`/disclosure/my?pageNum=${pageNum}&pageSize=${pageSize}`);
  },
  
  // 投稿を追加（別名）
  add: (data: { title: string; content: string; link?: string; images?: string[]; categoryId?: number; disclosurePrice?: number; imgUrl?: string }) => {
    return apiClient.post('/disclosure/add', data);
  }
};

// ================================================
// 🔔 通知相关API接口
// 处理系统通知、消息提醒等功能
// ================================================
export const notificationApi = {
  // 📋 获取通知列表
  getList: (pageNum: number, pageSize: number) => {
    return apiClient.get(`/notification/list?pageNum=${pageNum}&pageSize=${pageSize}`);
  },
  
  // 📧 获取我的通知（别名方法）
  getMyNotifications: () => {
    return apiClient.get('/notification/my');
  },
  
  // ✅ 标记通知为已读
  markAsRead: (notificationId: number) => {
    return apiClient.post('/notification/markAsRead', { notificationId });
  },
  
  // ✅ 标记所有通知为已读
  markAllAsRead: () => {
    return apiClient.post('/notification/markAllAsRead');
  },
  
  // 🔢 获取未读通知数量
  getUnreadCount: () => {
    return apiClient.get('/notification/unreadCount');
  },
  
  // ❌ 删除通知
  delete: (notificationId: number) => {
    return apiClient.post('/notification/delete', { notificationId });
  },
  
  // ❌ 删除通知（别名方法）
  deleteNotification: (notificationId: number) => {
    return apiClient.post('/notification/delete', { notificationId });
  }
};

// カテゴリー関連APIインターフェース（削除済み）

// ================================================
// 🛠️ 通用API接口
// 处理文件上传、系统配置等通用功能
// ================================================
export const commonApi = {
  // 📤 上传文件
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/common/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  
  // 📤 上传文件（别名方法）
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/common/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  
  // ⚙️ 获取系统配置
  getConfig: () => {
    return apiClient.get('/common/config');
  }
};

// ================================================
// 💬 评论相关API接口
// 处理评论的增删查功能
// ================================================
export const commentApi = {
  // ➕ 添加评论
  add: (data: { disclosureId: number; content: string; parentId?: number }) => {
    return apiClient.post('/comment/addComment', data);
  },
  
  // 📋 获取评论列表
  list: (disclosureId: number) => {
    return apiClient.post('/comment/queryComment', { disclosureId });
  },
  
  // ❌ 删除评论
  del: (commentId: number) => {
    return apiClient.post('/comment/delComment', { commentId });
  }
};

// 导出默认的axios客户端实例
export default apiClient;
