// ================================================
// 🏠 首页组件 - 主要功能页面
// ================================================

// 📦 导入必要的React核心库
import React, { useState, useEffect } from 'react';
// 🔄 导入路由相关组件
import { Link, useNavigate } from 'react-router-dom';
// 🎨 导入页面样式文件
import './Home.css';
// 🔧 导入API服务模块
import { goodsApi } from '../services/api';

// ================================================
// 📊 商品数据接口定义
// ================================================
interface Product {
  id: number;           // 商品唯一标识
  name: string;         // 商品名称
  price: number;        // 商品价格
  imageUrl: string;     // 商品图片URL
  platform: string;     // 平台名称
  originalPrice?: number; // 原始价格（可选）
  link?: string;        // 商品链接（可选）
  mallType?: number;    // 商城类型（可选）
}

// ================================================
// 🏠 首页主组件
// ================================================
const Home: React.FC = () => {
  // 📦 状态管理
  const [products, setProducts] = useState<Product[]>([]);    // 商品列表状态
  const [loading, setLoading] = useState(true);              // 加载状态
  const [searchQuery, setSearchQuery] = useState('');         // 搜索关键词状态

  // 🧭 路由导航钩子
  const navigate = useNavigate();

  // ================================================
  // 📋 分类导航数据 - Kakaku风格分类列表
  // 对应页面左侧边栏的分类导航区域
  // ================================================
  const categories = [
    { key: 'smartphone', name: 'Smartphones / SIM', query: 'スマートフォン' },     // 智能手机分类
    { key: 'laptop', name: 'PCs / Tablets', query: 'パソコン' },                   // 电脑平板分类
    { key: 'camera', name: 'Cameras', query: 'カメラ' },                           // 相机分类
    { key: 'appliance', name: 'Home Appliances', query: '家電' },                  // 家电分类
    { key: 'audio', name: 'Audio / Headphones', query: 'イヤホン' },               // 音频耳机分类
    { key: 'fashion', name: 'Fashion / Watches', query: 'ファッション' },          // 时尚手表分类
    { key: 'beauty', name: 'Beauty / Health', query: '美容' },                     // 美容健康分类
    { key: 'game', name: 'Games / Toys', query: 'ゲーム' },                        // 游戏玩具分类
    { key: 'outdoor', name: 'Sports / Outdoor', query: 'スポーツ' },               // 运动户外分类
    { key: 'car', name: 'Cars / Bikes', query: '車' }                              // 汽车摩托分类
  ];

  // ================================================
  // 🔄 组件挂载时加载推荐商品
  // 页面初始化时自动获取热门商品数据
  // ================================================
  useEffect(() => {
    fetchRecommendedProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ================================================
  // 📦 获取推荐商品数据的核心方法
  // 对应页面中部的人气商品排行榜区域
  // ================================================
  const fetchRecommendedProducts = async () => {
    setLoading(true);
    const collected: Product[] = [];
    try {
      // 🎯 优先使用实际平台数据：对热门关键词执行价格比较搜索，汇总最低价商品
      const querySeeds = ['iPhone 15', 'MacBook Air', 'Nintendo Switch', 'Sony WH-1000XM5', 'iPad Air'];

      for (const q of querySeeds) {
        try {
          const res = await goodsApi.compareGoods(q);
          if (res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
            // 各グループの最安値商品を展開
            res.data.data.forEach((group: { goodsList: { goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }[] }) => {
              const list = Array.isArray(group.goodsList) ? group.goodsList : [];
              if (list.length > 0) {
                // 选择最低价条目
                const cheapest = list.reduce((min: any, cur: any) => {
                  const mp = typeof cur.goodsPrice === 'number' ? cur.goodsPrice : Number(cur.goodsPrice) || 0;
                  const minp = typeof min.goodsPrice === 'number' ? min.goodsPrice : Number(min.goodsPrice) || 0;
                  return mp > 0 && (minp === 0 || mp < minp) ? cur : min;
                }, list[0]);
                if (cheapest && cheapest.goodsName && cheapest.goodsPrice && cheapest.goodsLink) {
                  collected.push({
                    id: (cheapest as any).goodsId || Math.floor(Math.random() * 1e9),
                    name: cheapest.goodsName,
                    price: cheapest.goodsPrice,
                    imageUrl: typeof (cheapest as any).imgUrl === 'string' ? (cheapest as any).imgUrl : '',
                    platform: getPlatformName((cheapest as any).mallType || 0),
                    originalPrice: cheapest.goodsPrice ? Math.floor(cheapest.goodsPrice * 1.1) : undefined,
                    link: cheapest.goodsLink,
                    mallType: (cheapest as any).mallType || 0
                  });
                }
              }
            });
          }
        } catch (e) {
          // 単個キーワード失敗時他のキーワードにフォールバック
          console.warn('compareGoods failed for', q, e);
        }

      }

      // 価格比較データが不足している場合は、単一プラットフォーム（楽天）検索にフォールバック
      if (collected.length < 5) {
        try {
          const fallbackRes = await goodsApi.searchGoods('iphone');
          const items = (fallbackRes.data && fallbackRes.data.data) ? fallbackRes.data.data : [];
          items.forEach((item: any) => {
            collected.push({
              id: item.goodsId || Math.floor(Math.random() * 1e9),
              name: item.goodsName,
              price: item.goodsPrice,
              imageUrl: typeof item.imgUrl === 'string' ? item.imgUrl : '',
              platform: getPlatformName(item.mallType),
              originalPrice: item.goodsPrice ? Math.floor(item.goodsPrice * 1.1) : undefined,
              link: item.goodsLink,
              mallType: item.mallType || 0
            });
          });
        } catch (e) {
          console.warn('searchGoods fallback failed', e);
        }
      }

      // 重複を削除（名前で）、最初の10件に制限
      const uniqueByName: Record<string, Product> = {};
      collected.forEach(p => {
        if (!uniqueByName[p.name]) {
          uniqueByName[p.name] = p;
        } else {
          // より安い価格を保持
          if (p.price > 0 && (uniqueByName[p.name].price === 0 || p.price < uniqueByName[p.name].price)) {
            uniqueByName[p.name] = p;
          }
        }
      });
      const finalList = Object.values(uniqueByName).slice(0, 10);
      setProducts(finalList);
    } catch (err) {
      console.error('商品の読み込みに失敗:', err);
      // フォールバックデータ
      setProducts(Array(5).fill(0).map((_, i) => ({
        id: i,
        name: 'Sample Product ' + (i + 1),
        price: 10000 + i * 500,
        imageUrl: '',
        platform: 'Demo',
        originalPrice: 12000,
        mallType: 10
      })));
    } finally {
      setLoading(false);
    }
  };

  // ================================================
  // 🔍 搜索处理函数
  // 对应页面顶部の検索欄機能
  // ================================================
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // 跳转到比价ページ并传递検索キーワード
      navigate(`/compare?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  // ================================================
  // 🏪 平台名称変換関数
  // 数値型のマールタイプを読みやすいプラットフォーム名に変換
  // ================================================
  const getPlatformName = (mallType: number) => {
    switch (mallType) {
      case 10: return '楽天市場';        // 乐天市场
      case 20: return 'Yahoo!ショッピング'; // Yahoo购物
      default: return 'その他';          // 其他平台
    }
  };
  


  // ================================================
  // 🎨 ページレンダリング部分
  // ================================================
  return (
    <div className="home">
      <div className="home-container">
        {/* ================================================
           📋 左側サイドバー領域 - 分類ナビゲーション
           対応ページ左側の垂直分類メニュー
           ================================================ */}
        <aside className="home-sidebar">
          <div className="sidebar-box">
            <h3 className="sidebar-header">カテゴリから探す</h3>
            <ul className="sidebar-menu">
              {categories.map((c) => (
                <li key={c.key}>
                  <div
                    className="sidebar-menu-item"
                    onClick={() => navigate(`/compare?query=${encodeURIComponent(c.query)}`)}
                  >
                    {c.name}
                  </div>
                </li>
              ))}
            </ul>
          </div>


        </aside>

        {/* ================================================
           📱 メインコンテンツ領域
           ================================================ */}
        <main className="home-main">
          {/* ================================================
             🔍 検索バー領域
             対応ページトップの水平検索ボックス
             ================================================ */}
          <div className="home-search-section">
            <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%', gap: '10px' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="商品名、型番、キーワードを入力..."
                className="home-search-input"
              />
              <button type="submit" className="home-search-btn">検索</button>
            </form>
          </div>



          {/* ================================================
             🏆 人気商品ランキング領域
             対応ページ中部の商品ランキングリスト
             ================================================ */}
          <div style={{ marginTop: '20px' }}>
            <div className="section-header">
              <h3 className="section-title">人気商品ランキング</h3>
            </div>

            <div className="ranking-list">
              {loading ? (
                // ローディング状態表示
                <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>ランキング読み込み中...</div>
              ) : (
                // 商品リストレンダリング
                products.map((product, index) => (
                  <div key={product.id || index} className="ranking-row">
                    {/* 順位番号 */}
                    <div className={`rank-num ${index < 3 ? 'top-3' : ''}`}>{index + 1}</div>
                    
                    {/* 商品画像 */}
                    <div className="rank-img">
                      <img
                        src={product.imageUrl || 'https://placehold.co/80x80'}
                        alt={product.name}
                        onError={(e) => (e.target as HTMLImageElement).src = 'https://placehold.co/80x80?text=NoImg'}
                      />
                    </div>
                    
                    {/* 商品情報 */}
                    <div className="rank-info">
                      {/* 商品名リンク */}
                      {product.link ? (
                        <a
                          href={product.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rank-title"
                        >
                          {product.name}
                        </a>
                      ) : (
                        <Link to={`/compare?query=${encodeURIComponent(product.name)}`} className="rank-title">
                          {product.name}
                        </Link>
                      )}
                      
                      {/* プラットフォームタグ */}
                      <div className="rank-meta">
                        <span className={`mall-tag mall-${product.mallType || 10}`}>
                          {getPlatformName(product.mallType || 10)}
                        </span>
                      </div>
                      
                      {/* 商品価格 */}
                      <div className="rank-price">
                        ¥{product.price.toLocaleString()}
                      </div>

                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Home;
