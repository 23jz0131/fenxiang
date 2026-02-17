import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Home.css';
import { goodsApi } from '../services/api';

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  platform: string;
  originalPrice?: number;
  link?: string;
  mallType?: number;
}

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  // Categories (Kakaku style list)
  const categories = [
    { key: 'smartphone', name: 'Smartphones / SIM', query: 'スマートフォン' },
    { key: 'laptop', name: 'PCs / Tablets', query: 'パソコン' },
    { key: 'camera', name: 'Cameras', query: 'カメラ' },
    { key: 'appliance', name: 'Home Appliances', query: '家電' },
    { key: 'audio', name: 'Audio / Headphones', query: 'イヤホン' },
    { key: 'fashion', name: 'Fashion / Watches', query: 'ファッション' },
    { key: 'beauty', name: 'Beauty / Health', query: '美容' },
    { key: 'game', name: 'Games / Toys', query: 'ゲーム' },
    { key: 'outdoor', name: 'Sports / Outdoor', query: 'スポーツ' },
    { key: 'car', name: 'Cars / Bikes', query: '車' }
  ];



  useEffect(() => {
    fetchRecommendedProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRecommendedProducts = async () => {
    setLoading(true);
    const collected: Product[] = [];
    try {
      // 優先的に実際のプラットフォームデータを使用：人気キーワードに対して価格比較検索を実行し、最安値商品を集計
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/compare?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  const getPlatformName = (mallType: number) => {
    switch (mallType) {
      case 10: return '楽天市場';
      case 20: return 'Yahoo!ショッピング';
      default: return 'その他';
    }
  };
  


  return (
    <div className="home">
      <div className="home-container">
        {/* Left Sidebar: Categories */}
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

        {/* Main Content */}
        <main className="home-main">
          {/* Search Bar */}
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



          {/* Ranking / Featured List */}
          <div style={{ marginTop: '20px' }}>
            <div className="section-header">
              <h3 className="section-title">人気商品ランキング</h3>
            </div>

            <div className="ranking-list">
              {loading ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>ランキング読み込み中...</div>
              ) : (
                products.map((product, index) => (
                  <div key={product.id || index} className="ranking-row">
                    <div className={`rank-num ${index < 3 ? 'top-3' : ''}`}>{index + 1}</div>
                    <div className="rank-img">
                      <img
                        src={product.imageUrl || 'https://placehold.co/80x80'}
                        alt={product.name}
                        onError={(e) => (e.target as HTMLImageElement).src = 'https://placehold.co/80x80?text=NoImg'}
                      />
                    </div>
                    <div className="rank-info">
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
                      <div className="rank-meta">
                        <span className={`mall-tag mall-${product.mallType || 10}`}>
                          {getPlatformName(product.mallType || 10)}
                        </span>
                      </div>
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
