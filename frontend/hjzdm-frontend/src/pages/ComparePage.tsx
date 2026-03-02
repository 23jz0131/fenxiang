// ================================================
// 💰 比价页面组件 - 商品价格比较核心功能
// ================================================

// 📦 导入必要的React核心库
import React, { useState, useEffect, useCallback } from 'react';
// 🔄 导入路由参数钩子
import { useSearchParams } from 'react-router-dom';
// 🎨 导入页面样式
import './ComparePage.css';
// 🔧 导入API服务
import { goodsApi, userApi } from '../services/api';

// ================================================
// 📊 数据接口定义
// ================================================

// 商品数据接口
interface Product {
  goodsId?: number;      // 商品ID（可选）
  goodsName: string;     // 商品名称
  goodsPrice: number;    // 商品价格
  goodsLink: string;     // 商品链接
  imgUrl?: string;       // 图片URL（可选）
  mallType: number;      // 平台类型
}

// 比价组接口
interface CompareGroup {
  goodsName: string;        // 商品名称
  goodsList: Product[];     // 商品列表
  lowestPrice: number | null; // 最低价格
  lowestPlatform?: string;  // 最低价格平台（可选）
}

// ================================================
// 💰 比价页面主组件
// ================================================
const ComparePage: React.FC = () => {
  // 🧭 获取URL搜索参数
  const [searchParams] = useSearchParams();
  
  // 🔍 搜索关键词状态（支持页面刷新后恢复）
  const [query, setQuery] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_query');
    return searchParams.get('query') || saved || '';
  });
  
  // 📦 比价结果分组状态
  const [compareGroups, setCompareGroups] = useState<CompareGroup[]>(() => {
    const saved = sessionStorage.getItem('comparePage_compareGroups');
    return saved ? JSON.parse(saved) : [];
  });
  
  // ⏳ 加载状态
  const [loading, setLoading] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_loading');
    return saved ? JSON.parse(saved) : false;
  });
  
  // ❌ 错误信息状态
  const [error, setError] = useState<string | null>(() => {
    const saved = sessionStorage.getItem('comparePage_error');
    return saved ? JSON.parse(saved) : null;
  });
  
  // 📋 排序选项状态
  const [sortOption, setSortOption] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_sortOption');
    return saved || 'price_asc';  // 默认价格升序（便宜到贵）
  });
  
  // 🛍️ 选中的平台筛选状态
  const [selectedPlatforms, setSelectedPlatforms] = useState<number[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedPlatforms');
    return saved ? JSON.parse(saved) : [];
  });
  
  // 💰 价格区间筛选状态
  const [minPrice, setMinPrice] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_minPrice');
    return saved || '';
  });
  
  const [maxPrice, setMaxPrice] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_maxPrice');
    return saved || '';
  });
  
  // 📄 分页状态
  const [currentPage, setCurrentPage] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_currentPage');
    return saved ? parseInt(saved) : 1;  // 默认第1页
  });
  
  const [pageSize, setPageSize] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_pageSize');
    return saved ? parseInt(saved) : 50;  // 默认每页50条
  });
  
  // ==================== 价格趋势图表状态管理 ====================
  // 控制价格趋势模态框的显示/隐藏状态
  const [trendOpen, setTrendOpen] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_trendOpen');
    return saved ? JSON.parse(saved) : false;
  });
  
  // 图表横轴标签（时间月份）
  const [trendLabels, setTrendLabels] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_trendLabels');
    return saved ? JSON.parse(saved) : [];
  });
  
  // 图表纵轴数据（价格序列）
  const [trendSeries, setTrendSeries] = useState<number[]>(() => {
    const saved = sessionStorage.getItem('comparePage_trendSeries');
    return saved ? JSON.parse(saved) : [];
  });
  
  // 图表标题（商品名称）
  const [trendTitle, setTrendTitle] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_trendTitle');
    return saved || '';
  });
  
  // 🔍 搜索来源状态（本地搜索 vs 比价搜索）
  const [searchSource, setSearchSource] = useState<'local' | 'compare'>('compare');
  
  // 页面加载时恢复搜索来源设置
  useEffect(() => {
    const saved = sessionStorage.getItem('comparePage_searchSource');
    if (saved === 'local' || saved === 'compare') {
      setSearchSource(saved);
    }
  }, []);
  
  // ✅ 已执行的搜索关键词
  const [executedQuery, setExecutedQuery] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_executedQuery');
    return saved || '';
  });
  
  // 📊 总商品数量
  const [totalItems, setTotalItems] = useState(() => {
    const saved = sessionStorage.getItem('comparePage_totalItems');
    return saved ? parseInt(saved) : 0;
  });
  


  // 🏷️ 各种属性筛选状态（已废弃的功能）
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedBrands');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedSeries, setSelectedSeries] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedSeries');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedModels, setSelectedModels] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedModels');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedStorage, setSelectedStorage] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedStorage');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedColors, setSelectedColors] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedColors');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedSizes, setSelectedSizes] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedSizes');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('comparePage_selectedCategories');
    return saved ? JSON.parse(saved) : [];
  });

  // 分类相关状态已移除

  // ================================================
  // 💾 状态持久化 - 将状态保存到sessionStorage
  // 页面刷新后可以恢复用户操作状态
  // ================================================
  useEffect(() => {
    sessionStorage.setItem('comparePage_query', query);
  }, [query]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_compareGroups', JSON.stringify(compareGroups));
  }, [compareGroups]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_loading', JSON.stringify(loading));
  }, [loading]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_error', JSON.stringify(error));
  }, [error]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_sortOption', sortOption);
  }, [sortOption]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_selectedPlatforms', JSON.stringify(selectedPlatforms));
  }, [selectedPlatforms]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_minPrice', minPrice);
  }, [minPrice]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_maxPrice', maxPrice);
  }, [maxPrice]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_currentPage', currentPage.toString());
  }, [currentPage]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_pageSize', pageSize.toString());
  }, [pageSize]);

  useEffect(() => {
    sessionStorage.setItem('comparePage_trendOpen', JSON.stringify(trendOpen));
  }, [trendOpen]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_trendLabels', JSON.stringify(trendLabels));
  }, [trendLabels]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_trendSeries', JSON.stringify(trendSeries));
  }, [trendSeries]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_trendTitle', trendTitle);
  }, [trendTitle]);

  useEffect(() => {
    sessionStorage.setItem('comparePage_searchSource', searchSource);
  }, [searchSource]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_executedQuery', executedQuery);
  }, [executedQuery]);
  
  useEffect(() => {
    sessionStorage.setItem('comparePage_totalItems', totalItems.toString());
  }, [totalItems]);
  
  // 分类功能已移除，使用静态分类

  // ページ読み込み時にURLパラメータがある場合のみ検索を実行
  useEffect(() => {
    if (query.trim()) {
      searchProducts(query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 分类属性功能已移除

  // Auto-search when filters change (Local Mode only)
  useEffect(() => {
    if (searchSource === 'local') {
      searchProducts(executedQuery || query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, searchSource, selectedPlatforms, executedQuery, query]);
  
  const ensureGoodsIdAndHistory = async (product: Product, event?: React.MouseEvent) => {
    // 直接跳转，不再记录浏览历史
    const targetUrl = product.goodsLink;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const searchProducts = useCallback(async (searchQuery: string) => {
    // Debug log removed
    if (!searchQuery.trim() && searchSource === 'compare') return;

    setExecutedQuery(searchQuery);
    setLoading(true);
    setError(null);

    try {
      if (searchSource === 'local') {
        const minP = minPrice ? Number(minPrice) : undefined;
        const maxP = maxPrice ? Number(maxPrice) : undefined;
        // Debug log removed
        const response = await goodsApi.getGoodsPage(searchQuery, {}, undefined, currentPage, pageSize, minP, maxP, selectedPlatforms);
        // Debug log removed

        if (response.data && response.data.code === 200) {
          const records = response.data.data.records || [];
          setTotalItems(response.data.data.total || 0);
          const processedData = records.map((g: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
            goodsName: g.goodsName,
            goodsList: [{
              goodsId: g.goodsId,
              goodsName: g.goodsName,
              goodsPrice: g.goodsPrice,
              goodsLink: g.goodsLink || '#',
              imgUrl: g.imgUrl,
              mallType: g.mallType || 0
            }],
            lowestPrice: g.goodsPrice,
            lowestPlatform: getPlatformName(g.mallType || 0)
          }));
          if (processedData.length === 0) {
            try {
              const cmpRes = await goodsApi.compareGoods(searchQuery);
              let responseData: { goodsName: string, goodsList: any[], lowestPrice: number, lowestPlatform: string }[] = [];
              if (cmpRes.data && cmpRes.data.data) {
                responseData = Array.isArray(cmpRes.data.data) ? cmpRes.data.data : [cmpRes.data.data];
              }
              let cmpProcessed: { goodsName: string, goodsList: any[], lowestPrice: number, lowestPlatform: string }[] = [];
              if (responseData.length > 0) {
                cmpProcessed = responseData.map((group: { goodsName: string, goodsList: any[], lowestPrice: number, lowestPlatform: string }) => {
                  const goodsList = Array.isArray(group.goodsList) ? group.goodsList : [];
                  let lowestPrice: number | null = null;
                  let lowestPlatform = '不明';
                  if (goodsList.length > 0) {
                    const lowestProduct = goodsList.reduce((lowest: any, current: any) =>
                      current.goodsPrice < lowest.goodsPrice ? current : lowest, goodsList[0]);
                    lowestPrice = lowestProduct.goodsPrice;
                    lowestPlatform = getPlatformName(lowestProduct.mallType);
                  }
                  return {
                    goodsName: group.goodsName || '不明な商品',
                    goodsList: goodsList.map((product: any) => ({
                      goodsId: product.goodsId,
                      goodsName: product.goodsName,
                      goodsPrice: product.goodsPrice,
                      goodsLink: product.goodsLink,
                      imgUrl: product.imgUrl || '',
                      mallType: product.mallType
                    })),
                    lowestPrice: lowestPrice || 0,
                    lowestPlatform
                  };
                });
              }
              setCompareGroups(cmpProcessed);
              setLoading(false);
              return;
            } catch (e) {
              console.warn('Fallback compare search failed', e);
            }
          }
          setCompareGroups(processedData);
          setLoading(false);
          return;
        } else {
          setCompareGroups([]);
          setTotalItems(0);
          try {
            const cmpRes = await goodsApi.compareGoods(searchQuery);
            let responseData: { goodsName: string, goodsList: any[], lowestPrice: number, lowestPlatform: string }[] = [];
            if (cmpRes.data && cmpRes.data.data) {
              responseData = Array.isArray(cmpRes.data.data) ? cmpRes.data.data : [cmpRes.data.data];
            }
            let processedData: { goodsName: string, goodsList: any[], lowestPrice: number, lowestPlatform: string }[] = [];
            if (responseData.length > 0) {
              processedData = responseData.map((group: { goodsName: string, goodsList: any[], lowestPrice: number | null, lowestPlatform: string }) => {
                const goodsList = Array.isArray(group.goodsList) ? group.goodsList : [];
                let lowestPrice: number | null = null;
                let lowestPlatform = '不明';
                if (goodsList.length > 0) {
                  const lowestProduct = goodsList.reduce((lowest: { goodsPrice: number, mallType?: number }, current: { goodsPrice: number, mallType?: number }) =>
                    current.goodsPrice < lowest.goodsPrice ? current : lowest, goodsList[0]);
                  lowestPrice = lowestProduct.goodsPrice;
                  lowestPlatform = getPlatformName((lowestProduct as any).mallType || 0);
                }
                return {
                  goodsName: group.goodsName || '不明な商品',
                  goodsList: goodsList.map((product: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
                    goodsId: product.goodsId,
                    goodsName: product.goodsName,
                    goodsPrice: product.goodsPrice,
                    goodsLink: product.goodsLink,
                    imgUrl: product.imgUrl,
                    mallType: product.mallType
                  })),
                  lowestPrice: lowestPrice || 0,
                  lowestPlatform
                };
              });
            }
            setCompareGroups(processedData);
          } catch (e) {
            console.warn('Fallback compare search failed', e);
          }
        }
        setLoading(false);
        return;
      }

      // デバッグ用ログ removed

      // 使用api.ts中定义のAPIサービス
      const response = await goodsApi.compareGoods(searchQuery);
      
      // API响应处理

      let responseData = [];
      
      // 响应数据处理
      if (response.data && response.data.data) {
        responseData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
      }

      // レスポンスデータを処理
      let processedData: { goodsName: string, goodsList: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }[], lowestPrice: number, lowestPlatform: string }[] = [];

      if (responseData.length > 0) {
        // APIが返すグループデータを適切に処理
        processedData = responseData.map((group: { goodsName: string, goodsList: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }[], lowestPrice: number, lowestPlatform: string }) => {
          // グループ内の商品リストを処理
          const goodsList = Array.isArray(group.goodsList) ? group.goodsList : [];

          // 最低価格とプラットフォームを特定
          let lowestPrice = null;
          let lowestPlatform = '不明';

          // 最低価格を計算
          if (goodsList.length > 0) {
            const lowestProduct = goodsList.reduce((lowest: any, current: any) =>
              current.goodsPrice < lowest.goodsPrice ? current : lowest, goodsList[0]);

            lowestPrice = lowestProduct.goodsPrice;
            lowestPlatform = getPlatformName(lowestProduct.mallType);
          }

          return {
            goodsName: group.goodsName || '不明な商品',
            goodsList: goodsList.map((product: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
              goodsId: product.goodsId,
              goodsName: product.goodsName,
              goodsPrice: product.goodsPrice,
              goodsLink: product.goodsLink,
              imgUrl: product.imgUrl,
              mallType: product.mallType
            })),
            lowestPrice: lowestPrice || 0,
            lowestPlatform: lowestPlatform
          };
        });

        // デバッグ用ログ removed
      }

      // Fallback: if compare returns empty, try local catalog search
      if (processedData.length === 0) {
        try {
          const localRes = await goodsApi.getGoodsPage(
            searchQuery,
            undefined,
            undefined,
            currentPage,
            pageSize,
            undefined,
            undefined,
            selectedPlatforms
          );
          if (localRes.data && localRes.data.code === 200) {
            const records = localRes.data.data?.records || [];
            setTotalItems(localRes.data.data?.total || 0);
            processedData = records.map((g: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
              goodsName: g.goodsName,
              goodsList: [{
                goodsId: g.goodsId,
                goodsName: g.goodsName,
                goodsPrice: g.goodsPrice,
                goodsLink: g.goodsLink || '#',
                imgUrl: g.imgUrl,
                mallType: g.mallType || 0
              }],
              lowestPrice: g.goodsPrice,
              lowestPlatform: getPlatformName(g.mallType || 0)
            }));
          }
          // If still empty, try name-based search as last resort
          if (processedData.length === 0) {
            try {
              const byNameRes = await goodsApi.searchGoodsByName(searchQuery);
              const list = (byNameRes.data && byNameRes.data.data)
                ? (Array.isArray(byNameRes.data.data) ? byNameRes.data.data : [byNameRes.data.data])
                : [];
              processedData = list.map((g: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
                goodsName: g.goodsName,
                goodsList: [{
                  goodsId: g.goodsId,
                  goodsName: g.goodsName,
                  goodsPrice: g.goodsPrice,
                  goodsLink: g.goodsLink || '#',
                  imgUrl: g.imgUrl,
                  mallType: g.mallType || 0
                }],
                lowestPrice: g.goodsPrice,
                lowestPlatform: getPlatformName(g.mallType || 0)
              }));
            } catch (e) {
              console.warn('Name-based fallback search failed', e);
            }
          }
        } catch (e) {
          console.warn('Local catalog fallback search failed', e);
        }
      }

      // 处理完成后的结果更新
      
      setCompareGroups(processedData);
      setLoading(false);
    } catch (err) {
      try {
        let processedData: { goodsName: string, goodsList: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }[], lowestPrice: number, lowestPlatform: string }[] = [];
        const searchRes = await goodsApi.searchGoods(searchQuery);
        const list = (searchRes.data && searchRes.data.data)
          ? (Array.isArray(searchRes.data.data) ? searchRes.data.data : [searchRes.data.data])
          : [];
        processedData = list.map((g: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
          goodsName: g.goodsName,
          goodsList: [{
            goodsId: g.goodsId,
            goodsName: g.goodsName,
            goodsPrice: g.goodsPrice,
            goodsLink: g.goodsLink || '#',
            imgUrl: g.imgUrl,
            mallType: g.mallType || 0
          }],
          lowestPrice: g.goodsPrice,
          lowestPlatform: getPlatformName(g.mallType || 0)
        }));
        if (processedData.length === 0) {
          const byNameRes = await goodsApi.searchGoodsByName(searchQuery);
          const byNameList = (byNameRes.data && byNameRes.data.data)
            ? (Array.isArray(byNameRes.data.data) ? byNameRes.data.data : [byNameRes.data.data])
            : [];
          processedData = byNameList.map((g: { goodsId: number, goodsName: string, goodsPrice: number, goodsLink: string, imgUrl: string, mallType: number }) => ({
            goodsName: g.goodsName,
            goodsList: [{
              goodsId: g.goodsId,
              goodsName: g.goodsName,
              goodsPrice: g.goodsPrice,
              goodsLink: g.goodsLink || '#',
              imgUrl: g.imgUrl,
              mallType: g.mallType || 0
            }],
            lowestPrice: g.goodsPrice,
            lowestPlatform: getPlatformName(g.mallType || 0)
          }));
        }
        setCompareGroups(processedData);
      } catch (fallbackErr) {
        setError('検索に失敗しました。後ほど再試行してください');
        console.warn(fallbackErr);
      } finally {
        setLoading(false);
      }
      console.warn(err);
    }
  }, [searchSource, currentPage, pageSize, selectedPlatforms, minPrice, maxPrice]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      searchProducts(query);
    }
  };

  const getPlatformName = (mallType: number) => {
    switch (mallType) {
      case 10: return '楽天市場';
      case 20: return 'Yahoo!ショッピング';
      default: return 'その他';
    }
  };



  const getPlatformBadgeClass = (mallType: number) => {
    switch (mallType) {
      case 10: return 'platform-badge rakuten';
      case 20: return 'platform-badge yahoo';
      default: return 'platform-badge';
    }
  };

  const allProducts: Product[] = compareGroups.flatMap(group => group.goodsList);
  const normalizedQuery = (executedQuery || query || '').toLowerCase();
  const buildSearchTokens = (q: string): string[] => {
    const n = (q || '').toLowerCase().trim();
    if (!n) return [];
    const baseParts = n.split(/[\s、，,。]+/).map(s => s.trim()).filter(Boolean);
    const splitToken = (t: string): string[] => {
      const res: string[] = [];
      let current = '';
      let currentType: 'latin' | 'other' | null = null;
      for (const ch of t) {
        const isLatin = /[a-z0-9]/i.test(ch);
        const type: 'latin' | 'other' = isLatin ? 'latin' : 'other';
        if (currentType === null || currentType === type) {
          current += ch;
          currentType = type;
        } else {
          if (current.length > 0) {
            res.push(current);
          }
          current = ch;
          currentType = type;
        }
      }
      if (current.length > 0) {
        res.push(current);
      }
      return res;
    };
    const allParts: string[] = [];
    baseParts.forEach(p => {
      const parts = splitToken(p);
      if (parts.length > 0) {
        allParts.push(...parts);
      } else {
        allParts.push(p);
      }
    });
    const deduped = Array.from(new Set(allParts));
    return deduped.filter(p => p.length >= 2);
  };
  const searchTokens = buildSearchTokens(normalizedQuery);
  const hasDeviceKeyword = /iphone|galaxy|xiaomi|huawei|pixel|xperia|ipad|macbook|thinkpad|notebook|laptop|surface|switch|playstation|ps5|xbox|tv|bravia|regza|monitor|display|camera|eos|alpha|冷蔵庫|冰箱|洗濯機|洗衣机|airpods|buds/i.test(normalizedQuery);
  const hasAccessoryKeyword = /ケース|カバー|フィルム|充電器|ケーブル|保護|スタンド|ガラス|バンパー|壳|膜|支架|充電器|アダプタ|adapter|case|cover|charger|cable|ストラップ|ホルダー|dock|ドック|イヤホン|ヘッドホン/i.test(normalizedQuery);
  const shouldFilterAccessories = hasDeviceKeyword && !hasAccessoryKeyword;
  const isAccessoryProduct = (name: string) => {
    const n = (name || '').toLowerCase();
    return /ケース|カバー|フィルム|充電器|ケーブル|保護|スタンド|ガラス|バンパー|ストラップ|ホルダー|dock|ドック|adapter|アダプタ|イヤホン|ヘッドホン|screen protector|case|cover|charger|cable/.test(n);
  };
  const knownBrands = ['Apple', 'Samsung', 'Sony', 'Xiaomi', 'Huawei', 'Lenovo', 'Dell', 'HP', 'ASUS', 'Acer', 'Nintendo', 'Microsoft', 'Canon', 'Nikon'];
  const parseFacets = (name: string) => {
    const n = name || '';
    const brand = knownBrands.find(b => new RegExp(b, 'i').test(n)) || '';
    const seriesMatch = n.match(/(iPhone|MacBook|iPad|Galaxy|ThinkPad|Surface|PlayStation|Switch|WH-\d{4}XM\d|RX\s?\d{3,}|EOS\s?\w+)/i);
    const series = seriesMatch ? seriesMatch[1] : '';
    const modelMatch = n.match(/([A-Za-z]{1,3}-?\d{2,4}[A-Za-z]?|\bPro Max\b|\bPro\b|\bUltra\b|\bPlus\b|\bAir\b|\bMini\b)/i);
    const model = modelMatch ? modelMatch[1] : '';
    const storageMatch = n.match(/(\b\d{2,4}\s?(GB|TB)\b)/i);
    const storage = storageMatch ? storageMatch[1].replace(/\s+/g, '') : '';
    const colorMatch = n.match(/\b(Black|White|Silver|Blue|Red|Green|Gold|Pink|Gray|Space Gray|Midnight|ブラック|ホワイト|シルバー|ブルー|レッド|グリーン|ゴールド|ピンク|グレー|スペースグレイ|ミッドナイト)\b/i);
    const color = colorMatch ? colorMatch[1] : '';
    const sizeMatch = n.match(/(\b\d{1,2}(?:\.\d)?\s?(?:吋|インチ|"|英寸)\b)/);
    const size = sizeMatch ? sizeMatch[1] : '';
    return { brand, series, model, storage, color, size };
  };
  const facetIndex = allProducts.map(p => parseFacets(p.goodsName));

  const parseCategory = (name: string) => {
    const n = (name || '').toLowerCase();
    if (/手机壳|ケース|保護壳|カバー/.test(n)) return { parent: 'スマホアクセサリー', child: 'ケース' };
    if (/iphone|galaxy|xiaomi|huawei|pixel|xperia/.test(n)) return { parent: '携帯電話・スマートフォン', child: 'スマートフォン本体' };
    if (/ipad|galaxy tab|surface|tablet/.test(n)) return { parent: 'パソコン・タブレット', child: 'タブレットPC' };
    if (/macbook|thinkpad|notebook|laptop/.test(n)) return { parent: 'パソコン・タブレット', child: 'ノートパソコン' };
    if (/monitor|display|显示器/.test(n)) return { parent: 'パソコン周辺機器', child: 'モニター' };
    if (/mouse|keyboard|鼠标|键盘/.test(n)) return { parent: 'パソコン周辺機器', child: 'キーボード・マウス' };
    if (/airpods|buds|wh-|wf-|耳机/.test(n)) return { parent: 'オーディオ・楽器', child: 'ヘッドホン・イヤホン' };
    if (/tv|bravia|regza|电视/.test(n)) return { parent: 'テレビ・映像機器', child: 'テレビ' };
    if (/camera|eos|alpha|相机/.test(n)) return { parent: 'カメラ', child: 'デジタルカメラ' };
    if (/lens|镜头/.test(n)) return { parent: 'カメラ', child: 'レンズ' };
    if (/fridge|refrigerator|冰箱/.test(n)) return { parent: '生活家電', child: '冷蔵庫' };
    if (/washing|washer|洗衣机/.test(n)) return { parent: '生活家電', child: '洗濯機' };
    return { parent: 'その他', child: 'その他' };
  };

  const categoriesAll = Array.from(new Set(allProducts.map(p => {
    const c = parseCategory(p.goodsName);
    return `${c.parent}>${c.child}`;
  }).filter(x => x !== '其他>其他')));

  // Build hierarchy tree
  const categoryTree: Record<string, string[]> = {};
  categoriesAll.forEach(c => {
    const [p, child] = c.split('>');
    if (!categoryTree[p]) categoryTree[p] = [];
    if (!categoryTree[p].includes(child)) categoryTree[p].push(child);
  });

  const filteredProducts: Product[] = allProducts.filter(p => {
    const platformOk = selectedPlatforms.length === 0 || selectedPlatforms.includes(p.mallType);
    const minOk = minPrice === '' || (!isNaN(Number(minPrice)) && p.goodsPrice >= Number(minPrice));
    const maxOk = maxPrice === '' || (!isNaN(Number(maxPrice)) && p.goodsPrice <= Number(maxPrice));
    const f = parseFacets(p.goodsName);
    const brandOk = selectedBrands.length === 0 || (f.brand && selectedBrands.includes(f.brand));
    const seriesOk = selectedSeries.length === 0 || (f.series && selectedSeries.includes(f.series));
    const modelOk = selectedModels.length === 0 || (f.model && selectedModels.includes(f.model));
    const storageOk = selectedStorage.length === 0 || (f.storage && selectedStorage.includes(f.storage));
    const colorOk = selectedColors.length === 0 || (f.color && selectedColors.includes(f.color));
    const sizeOk = selectedSizes.length === 0 || (f.size && selectedSizes.includes(f.size));

    const cat = parseCategory(p.goodsName);
    const catStr = `${cat.parent}>${cat.child}`;
    const categoryOk = selectedCategories.length === 0 ||
      selectedCategories.some(sc => sc === cat.parent || sc === catStr);

    const validData = p.goodsPrice > 0 && p.goodsLink && p.goodsLink !== '#' && p.goodsLink !== '';
    const accessoryOk = !shouldFilterAccessories || !isAccessoryProduct(p.goodsName);
    const nameLower = (p.goodsName || '').toLowerCase();
    const keywordOk = searchTokens.length === 0 || searchTokens.every(t => nameLower.includes(t));

    return platformOk && minOk && maxOk && brandOk && seriesOk && modelOk && storageOk && colorOk && sizeOk && categoryOk && validData && accessoryOk && keywordOk;
  });
  const sortedProducts: Product[] = [...filteredProducts].sort((a, b) => {
    if (sortOption === 'price_asc') return a.goodsPrice - b.goodsPrice;
    if (sortOption === 'price_desc') return b.goodsPrice - a.goodsPrice;
    if (sortOption === 'platform') return a.mallType - b.mallType;
    if (sortOption === 'name') return a.goodsName.localeCompare(b.goodsName);
    return 0;
  });
  const togglePlatform = (mt: number) => {
    setSelectedPlatforms(prev => prev.includes(mt) ? prev.filter(x => x !== mt) : [...prev, mt]);
  };

  const totalPages = searchSource === 'local'
    ? Math.max(1, Math.ceil(totalItems / pageSize))
    : Math.max(1, Math.ceil(sortedProducts.length / pageSize));

  const currentPageProducts = sortedProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const goPrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const goNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));


  const getSellerFromLink = (url?: string) => {
    if (!url) return '不明な店铺';
    try {
      const u = new URL(url.startsWith('http') ? url : ('https://' + url.replace(/^\/\//, '')));
      return u.hostname.replace(/^www\./, '');
    } catch {
      return '不明な店铺';
    }
  };

  return (
    <div className="compare-page">
      {/* ==================== 搜索区域 ==================== */}
      <div className="search-section">
        <h1>商品価格比較</h1>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)} // 状态仅更新，不触发搜索
            placeholder="商品名を入力して価格比較..."
            className="search-input"
          />
          <button type="submit" className="search-button">検索</button>
        </form>
      </div>

      {/* ==================== 状态提示 ==================== */}
      {loading && <div className="loading">検索中...</div>}
      {error && <div className="error">{error}</div>}

      {/* ==================== 主要内容容器 ==================== */}
      {/* 当不处于加载/错误状态，或有结果时，或需要显示侧边栏时显示 */}
      {!loading && !error && (
        <div className="compare-container">
          
          {/* ==================== 侧边栏过滤器 ==================== */}
          <div className="sidebar">
            
            {/* 分类树功能（本地模式）- 已按要求移除 */}

            {/* 动态过滤器功能 - 已移除 */}

            {/* 比价模式分类过滤器 - 已按要求移除 */}

            {/* 价格区间过滤器 */}
            <div className="sidebar-section">
              <h3 className="sidebar-title">価格帯</h3>
              <div className="price-range-inputs">
                <input 
                  type="number" 
                  placeholder="¥ min" 
                  value={minPrice} 
                  onChange={e => setMinPrice(e.target.value)} 
                />
                <span>-</span>
                <input 
                  type="number" 
                  placeholder="¥ max" 
                  value={maxPrice} 
                  onChange={e => setMaxPrice(e.target.value)} 
                />
              </div>
            </div>

            {/* 平台过滤器 */}
            <div className="sidebar-section">
              <h3 className="sidebar-title">商城</h3>
              <ul className="filter-list">
                <li>
                  <label>
                    <input 
                      type="checkbox" 
                      checked={selectedPlatforms.includes(10)} 
                      onChange={() => togglePlatform(10)} 
                    /> 
                    楽天
                  </label>
                </li>
                <li>
                  <label>
                    <input 
                      type="checkbox" 
                      checked={selectedPlatforms.includes(20)} 
                      onChange={() => togglePlatform(20)} 
                    /> 
                    Yahoo!ショッピング
                  </label>
                </li>
              </ul>
            </div>
          </div>

          {/* ==================== 主内容区域 ==================== */}
          <div className="main-content">
            
            {/* 结果头部 - 排序控件 */}
            <div className="results-header">
              <div className="sort-bar">
                <span className="sort-label">並び替え:</span>
                <button 
                  className={`sort-tab ${sortOption === 'price_asc' ? 'active' : ''}`} 
                  onClick={() => setSortOption('price_asc')}
                >
                  価格: 安い順
                </button>
                <button 
                  className={`sort-tab ${sortOption === 'price_desc' ? 'active' : ''}`} 
                  onClick={() => setSortOption('price_desc')}
                >
                  価格: 高い順
                </button>
              </div>
            </div>

            {/* ==================== 商品列表视图 ==================== */}
            <div className="product-list-view">
              {currentPageProducts.map((product, index) => (
                // ==================== 单个商品卡片结构 ====================
                <div key={index} className="product-row">
                  
                  {/* 左侧：商品图片区域 */}
                  <div className="p-image">
                    <img 
                      src={product.imgUrl || '/images/default-product.png'} 
                      alt={product.goodsName} 
                      onError={(e) => (e.target as HTMLImageElement).src = '/images/default-product.png'} 
                    />
                  </div>
                  
                  {/* 中间：商品信息区域 */}
                  <div className="p-info">
                    
                    {/* 商品标题行 */}
                    <div className="p-title-row">
                      <a
                        href={product.goodsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-title"
                        onClick={(e) => { ensureGoodsIdAndHistory(product, e); }}
                      >
                        {product.goodsName}
                      </a>
                    </div>
                    
                    {/* 商品规格信息（品牌|系列|型号|存储|颜色|尺寸）*/}
                    <div className="p-specs">
                      {(function () {
                        const f = parseFacets(product.goodsName);
                        const parts = [f.brand, f.series, f.model, f.storage, f.color, f.size].filter(Boolean);
                        return parts.join(' | ');
                      })()}
                    </div>
                    
                    {/* 平台标签和商家信息 */}
                    <div className="p-meta">
                      <span className={`mall-tag mall-${product.mallType}`}>
                        {getPlatformName(product.mallType)}
                      </span>
                      <span className="seller">
                        {getSellerFromLink(product.goodsLink)}
                      </span>
                    </div>
                  </div>
                  
                  {/* 右侧：操作按钮区域 */}
                  <div className="p-action">
                    
                    {/* 商品价格显示 */}
                    <div className="p-price">
                      {product.goodsPrice.toLocaleString()}円
                    </div>
                    
                    {/* 购买按钮 - 核心购买功能 */}
                    <a
                      href={product.goodsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shop"
                      onClick={(e) => { ensureGoodsIdAndHistory(product, e); }}
                    >
                      購入する
                    </a>

                    {/* 价格推移图按钮 - 点击生成并显示价格趋势图表 */}
                    <button className="btn-trend" onClick={() => {
                      // 设置图表标题为当前商品名称
                      const title = product.goodsName;
                      
                      // 生成过去12个月的时间标签 [YYYY-MM格式]
                      const labels = Array.from({ length: 12 }, (_, i) => {
                        const d = new Date();
                        d.setMonth(d.getMonth() - (11 - i));  // 从11个月前到当前月
                        const m = (d.getMonth() + 1).toString().padStart(2, '0');
                        return `${d.getFullYear()}-${m}`;
                      });
                      
                      // 基于当前商品价格生成模拟价格趋势数据
                      const base = Math.max(1, product.goodsPrice);  // 基准价格
                      let val = base * 1.0;  // 初始值
                      
                      // 生成12个月的价格序列
                      const series = labels.map((_, i) => {
                        // 使用正弦函数模拟市场价格周期性波动
                        const drift = 1 + Math.sin(i / 3) * 0.05;  // ±5%的周期波动
                        
                        // 添加随机噪声使数据更真实（±4%）
                        const noise = 1 + ((Math.random() - 0.5) * 0.08);
                        
                        // 计算新价格值并确保不小于1
                        val = Math.max(1, val * drift * noise);
                        return Math.round(val);  // 四舍五入到整数
                      });
                      
                      // 更新状态并打开价格趋势模态框
                      setTrendTitle(title);
                      setTrendLabels(labels);
                      setTrendSeries(series);
                      setTrendOpen(true);
                    }}>価格推移</button>
                  </div>
                </div>
              ))}
            </div>

            {/* ==================== 分页控制 ==================== */}
            <div className="pagination-controls">
              <button type="button" onClick={goPrev} disabled={currentPage === 1}>
                上一页
              </button>
              <span className="page-info">
                {currentPage} / {totalPages}
              </span>
              <button type="button" onClick={goNext} disabled={currentPage === totalPages}>
                下一页
              </button>
            </div>
          </div>

          {/* ==================== 价格趋势图表模态框 ==================== */}
          {trendOpen && (
            <div className="price-trend-modal" onClick={() => setTrendOpen(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                
                {/* 模态框头部 */}
                <div className="modal-header">
                  <span className="modal-title">{trendTitle}</span>
                  <button type="button" className="modal-close" onClick={() => setTrendOpen(false)}>
                    ×
                  </button>
                </div>
                
                {/* 模态框主体 */}
                <div className="modal-body">
                  <div className="trend-chart">
                    
                    {/* SVG价格趋势图表渲染 */}
                    {(function () {
                      const width = 600;   // 图表宽度
                      const height = 280;  // 图表高度
                      const padding = 32;  // 边距
                      
                      // 计算X轴坐标（均匀分布）
                      const xs = trendSeries.map((_, i) => 
                        padding + (i * (width - 2 * padding)) / (trendSeries.length - 1)
                      );
                      
                      // 计算Y轴范围
                      const minV = Math.min(...trendSeries);
                      const maxV = Math.max(...trendSeries);
                      
                      // 计算Y轴坐标（价格映射到图表高度）
                      const ys = trendSeries.map(v => 
                        height - padding - ((v - minV) / (Math.max(1, maxV - minV))) * (height - 2 * padding)
                      );
                      
                      // 生成SVG路径数据
                      const path = xs.map((x, i) => 
                        `${i === 0 ? 'M' : 'L'}${x},${ys[i]}`
                      ).join(' ');
                      
                      // 生成网格线Y坐标
                      const gridY = [0.25, 0.5, 0.75].map(r => 
                        height - padding - r * (height - 2 * padding)
                      );
                      
                      return (
                        <svg width={width} height={height} role="img" aria-label="価格トレンドチャート">
                          
                          {/* 水平网格线 */}
                          {gridY.map((gy, i) => (
                            <line key={i} x1={padding} y1={gy} x2={width - padding} y2={gy} stroke="#eee" />
                          ))}
                          
                          {/* 价格趋势折线 */}
                          <path d={path} fill="none" stroke="#ff4400" strokeWidth={2} />
                          
                          {/* 数据点圆圈 */}
                          {xs.map((x, i) => (
                            <circle key={i} cx={x} cy={ys[i]} r={3} fill="#ff4400" />
                          ))}
                          
                          {/* 起始时间标签 */}
                          <text x={padding} y={height - 8} fontSize={12} fill="#999">
                            {trendLabels[0]}
                          </text>
                          
                          {/* 结束时间标签 */}
                          <text x={width - padding - 60} y={height - 8} fontSize={12} fill="#999">
                            {trendLabels[trendLabels.length - 1]}
                          </text>
                        </svg>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 无结果提示 ==================== */}
      {!loading && !error && compareGroups.length === 0 && query && (
        <div className="no-results">
          <p>関連商品が見つかりません</p>
        </div>
      )}
    </div>
  );
};

export default ComparePage;
