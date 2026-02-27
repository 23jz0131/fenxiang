package com.wray.hjzdm.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
// PageHelper相关导入已移除（未实际使用）
import com.wray.hjzdm.common.BaseContext;
import com.wray.hjzdm.dto.CompareGroupDTO;
import com.wray.hjzdm.dto.QueryDTO;
import com.wray.hjzdm.entity.Goods;
import com.wray.hjzdm.mapper.GoodsMapper;
import com.wray.hjzdm.service.GoodsService;
import com.wray.hjzdm.util.RakutenIchibaApiUtil;
import com.wray.hjzdm.util.YahooShoppingApiUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * 🛒 商品服务实现类
 * 负责处理所有商品相关的业务逻辑
 * 就像商品管理的总调度室，协调各个组件工作
 */
@Slf4j
@Service
public class GoodsServiceImpl extends ServiceImpl<GoodsMapper, Goods> implements GoodsService {

    /**
     * 📦 商品数据访问对象
     * 负责与数据库交互，执行CRUD操作
     */
    @Autowired
    private GoodsMapper goodsMapper;
    
    
    /**
     * 🛒 Yahoo购物API工具
     * 负责调用Yahoo平台的商品搜索API
     */
    @Autowired
    private YahooShoppingApiUtil yahooApiUtil;
    
    /**
     * 🛒 乐天市场API工具
     * 负责调用乐天平台的商品搜索API
     */
    @Autowired
    private RakutenIchibaApiUtil rakutenApiUtil;

    /**
     * 🔍 商品搜索方法（预留接口）
     * 参数：搜索关键词、属性筛选条件、分类ID
     * 返回：符合条件的商品列表
     * 目前返回空列表，可根据需要实现具体逻辑
     */
    public List<Goods> searchGoods(String query, java.util.Map<Long, String> attrFilters, Long catId) {
        return new ArrayList<>();
    }

    /**
     * ⚖️ 商品比价核心方法（最重要的功能！）
     * 参数：搜索条件DTO
     * 返回：比价结果列表
     * 
     * 工作流程：
     * 1. 从乐天API获取商品数据
     * 2. 从Yahoo API获取商品数据
     * 3. 合并所有商品数据
     * 4. 按商品名称分组
     * 5. 找出每组的最低价格
     * 6. 返回整理好的比价结果
     */
    @Override
    public List<CompareGroupDTO> compareGoods(QueryDTO queryDto) {
        log.info("========== 开始商品比价搜索 ==========");
            
        // 获取搜索关键词
        String searchKeyword = queryDto.getQuery();
        if (searchKeyword == null || searchKeyword.trim().isEmpty()) {
            searchKeyword = queryDto.getKeyword();
            if (searchKeyword != null && !searchKeyword.trim().isEmpty()) {
                queryDto.setQuery(searchKeyword);
            }
        }
            
        log.info("搜索关键词: {}", searchKeyword);
    
        // 准备收集所有平台的商品数据
        List<Goods> allGoods = new ArrayList<>();
            
        try {
            // 调用乐天API搜索商品
            log.info("开始乐天商品搜索...");
            List<Goods> rakutenGoods = rakutenApiUtil.searchGoods(searchKeyword, 15);
            allGoods.addAll(rakutenGoods);
            log.info("乐天搜索返回 {} 个商品", rakutenGoods.size());
        } catch (Exception e) {
            log.error("乐天API调用失败: ", e);
        }
            
        try {
            // 调用Yahoo API搜索商品
            log.info("开始Yahoo商品搜索...");
            List<Goods> yahooGoods = yahooApiUtil.searchGoods(searchKeyword, 15);
            allGoods.addAll(yahooGoods);
            log.info("Yahoo搜索返回 {} 个商品", yahooGoods.size());
        } catch (Exception e) {
            log.error("Yahoo API调用失败: ", e);
        }
            
        log.info("总共获取商品数量: {}", allGoods.size());
    
        // 如果没有找到商品，返回空结果
        if (allGoods.isEmpty()) {
            log.warn("未找到任何商品，返回空结果");
            return new ArrayList<>();
        }
    
        // 按商品名称分组（简化版本）
        Map<String, List<Goods>> groupedGoods = new HashMap<>();
        groupedGoods.put(searchKeyword, allGoods);
    
        // 准备比价结果
        List<CompareGroupDTO> result = new ArrayList<>();
    
        // 处理每个商品组
        for (Map.Entry<String, List<Goods>> entry : groupedGoods.entrySet()) {
            String goodsName = entry.getKey();
            List<Goods> goodsList = entry.getValue();
    
            // 找出该组中的最低价格和对应平台
            double minPrice = Double.MAX_VALUE;
            String lowestPlatform = "未知";
    
            for (Goods goods : goodsList) {
                if (goods.getGoodsPrice() != null && goods.getGoodsPrice() < minPrice) {
                    minPrice = goods.getGoodsPrice();
                    // 根据平台类型确定平台名称
                    switch (goods.getMallType()) {
                        case 10:
                            lowestPlatform = "楽天市場";
                            break;
                        case 20:
                            lowestPlatform = "Yahoo!ショッピング";
                            break;
                        default:
                            lowestPlatform = "その他";
                    }
                }
            }
    
            // 创建比价结果对象
            CompareGroupDTO dto = new CompareGroupDTO();
            dto.setGoodsName(goodsName);
            dto.setGoodsList(goodsList);
            dto.setLowestPrice(minPrice);
            dto.setLowestPlatform(lowestPlatform);
    
            result.add(dto);
        }
    
        log.info("========== 比价搜索完成，返回 {} 个结果 ==========", result.size());
        return result;
    }

    /**
     * 📋 查询商品详情
     * 参数：商品ID
     * 返回：单个商品的详细信息
     * 通过商品ID从数据库查询完整商品信息
     */
    @Override
    public Goods queryGoodsDetail(Long goodsId) {
        return goodsMapper.selectById(goodsId);
    }

    // 💖 点赞相关方法已删除（功能已移除）

    /**
     * 👤 查询当前用户发布的商品
     * 参数：分页查询条件
     * 返回：当前用户发布的商品列表
     * 用于"我的商品"页面展示
     */
    @Override
    public List<Goods> queryMyGoods(QueryDTO queryDto) {
        // 使用MyBatis Plus分页，替代PageHelper
        Long userId = BaseContext.getCurrentId();
        List<Goods> goodsList = goodsMapper.selectList(
                new LambdaQueryWrapper<Goods>().eq(Goods::getAuthor, userId));
        return goodsList;
    }

    // 💖 queryMyCollect方法已删除（依赖已删除的GoodsCollect）
    
    /**
     * 🗑️ 删除商品
     * 参数：商品ID
     * 返回：是否删除成功
     * 只有商品作者才能删除自己的商品
     */
    @Override
    @Transactional
    public boolean delete(Long goodsId) {
        // 先查询商品信息
        Goods goods = goodsMapper.selectById(goodsId);
        if (goods == null) {
            return false;  // 商品不存在
        }
            
        // 检查当前用户是否为商品作者
        Long currentId = BaseContext.getCurrentId();
        boolean isAuthor = Objects.equals(goods.getAuthor(), currentId);
        if (!isAuthor) {
            return false;  // 无权限删除
        }
            
        // 执行删除操作
        goodsMapper.deleteById(goodsId);
        return true;
    }

    /**
     * ➕ 添加商品
     * 参数：商品信息
     * 返回：是否添加成功
     * 将新商品信息保存到数据库
     */
    @Override
    public boolean add(Goods goods) {
        return goodsMapper.insert(goods) > 0;
    }

    /**
     * 🔍 查询商品列表（预留接口）
     * 参数：查询条件
     * 返回：商品列表
     * 目前返回空列表，可根据需要实现具体逻辑
     */
    @Override
    public List<Goods> queryGoods(QueryDTO queryDto) {
        return new ArrayList<>();
    }


    /**
     * 🔎 按名称查询商品（预留接口）
     * 参数：商品名称关键词
     * 返回：匹配的商品列表
     * 目前返回空列表，可根据需要实现具体逻辑
     */
    @Override
    public List<Goods> queryGoodsByName(String query) {
        return new ArrayList<>();
    }

    /**
     * 📊 按条件分页查询商品（预留接口）
     * 参数：分页查询条件
     * 返回：分页结果
     * 目前返回空页面，可根据需要实现具体逻辑
     */
    @Override
    public Page<Goods> queryByCondition(QueryDTO queryDto) {
        return new Page<>();
    }

    /**
     * 📈 查询所有商品（分页）（预留接口）
     * 参数：分页查询条件
     * 返回：分页结果
     * 目前返回空页面，可根据需要实现具体逻辑
     */
    @Override
    public Page<Goods> queryAllGoods(QueryDTO queryDto) {
        return new Page<>();
    }

    /**
     * ✅ 审核通过商品（预留接口）
     * 参数：商品ID
     * 返回：是否审核成功
     * 目前返回false，可根据需要实现具体逻辑
     */
    @Override
    public boolean auditPass(Long goodsId) {
        return false;
    }

    /**
     * ❌ 审核拒绝商品（预留接口）
     * 参数：商品ID
     * 返回：是否审核成功
     * 目前返回false，可根据需要实现具体逻辑
     */
    @Override
    public boolean auditReject(Long goodsId) {
        return false;
    }

    private String normalizeQuery(String query) {
        if (query == null) return "";

        // 移除多余空格
        String normalized = query.replaceAll("\\s+", " ").trim();

        // 转换全角字符为半角
        StringBuilder sb = new StringBuilder();
        for (char c : normalized.toCharArray()) {
            // 全角英文字母转半角
            if (c >= 'Ａ' && c <= 'Ｚ') {
                sb.append((char) (c - 'Ａ' + 'A'));
            } else if (c >= 'ａ' && c <= 'ｚ') {
                sb.append((char) (c - 'ａ' + 'a'));
            }
            // 全角数字转半角
            else if (c >= '０' && c <= '９') {
                sb.append((char) (c - '０' + '0'));
            }
            // 其他字符保持不变
            else {
                sb.append(c);
            }
        }
        normalized = sb.toString();

        return normalized;
    }

    /**
     * 标准化商品名称用于比价分组
     * 解决不同平台商品名称格式差异导致无法正确分组的问题
     */
    private String standardizeProductName(Goods goods) {
        if (goods == null || goods.getGoodsName() == null) {
            return "";
        }

        String name = goods.getGoodsName().trim();

        // 提取核心品牌和型号信息
        // 优先提取知名品牌
        String[] brands = {"iPhone", "iPad", "MacBook", "AirPods", "Apple",
                "Nintendo", "Switch", "PlayStation", "Xbox",
                "Samsung", "Galaxy", "Sony", "Google", "Pixel"};

        StringBuilder coreName = new StringBuilder();

        // 查找品牌
        for (String brand : brands) {
            if (name.toLowerCase().contains(brand.toLowerCase())) {
                coreName.append(brand).append(" ");
                break;
            }
        }

        // 提取型号数字
        java.util.regex.Pattern numberPattern = java.util.regex.Pattern.compile("(\\\\d+[\\\\.\\\\d]*)");
        java.util.regex.Matcher matcher = numberPattern.matcher(name);
        if (matcher.find()) {
            coreName.append(matcher.group(1)).append(" ");
        }

        // 提取重要的产品系列关键词
        String[] series = {"Pro", "Max", "Mini", "Plus", "Ultra", "Standard",
                "Lite", "SE", "Air", "Touch", "Classic"};

        for (String serie : series) {
            if (name.toLowerCase().contains(serie.toLowerCase())) {
                coreName.append(serie).append(" ");
                break;
            }
        }

        String standardized = coreName.toString().trim();

        // 如果提取不到核心信息，使用原名称的关键部分
        if (standardized.isEmpty()) {
            // 取前20个字符作为基础
            standardized = name.length() > 20 ? name.substring(0, 20) : name;
        }

        log.debug("商品名称标准化: '{}' -> '{}' (平台:{})",
                goods.getGoodsName(), standardized, goods.getMallType());

        return standardized;
    }
}