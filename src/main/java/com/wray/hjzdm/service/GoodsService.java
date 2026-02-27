package com.wray.hjzdm.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.wray.hjzdm.dto.CompareGroupDTO;
// OperateDTO import removed (点赞功能已删除)
import com.wray.hjzdm.dto.QueryDTO;
import com.wray.hjzdm.entity.Goods;

import java.util.List;
import java.util.Set;

public interface GoodsService extends IService<Goods> {

    /* ========= 原有功能（不要动） ========= */

    boolean add(Goods goods);

    /**
     * 单平台搜索（当前：Rakuten）
     */
    List<Goods> queryGoods(QueryDTO queryDto);

    Goods queryGoodsDetail(Long goodsId);

    List<Goods> queryGoodsByName(String query);

    // 点赞相关方法已删除

    List<Goods> queryMyGoods(QueryDTO queryDto);

    boolean delete(Long goodsId);

    // queryMyCollect方法已删除（依赖已删除的GoodsCollect）

    Page<Goods> queryByCondition(QueryDTO queryDto);

    Page<Goods> queryAllGoods(QueryDTO queryDto);

    boolean auditPass(Long goodsId);

    boolean auditReject(Long goodsId);


    /* ========= 🔥 比价核心功能 ========= */

    /**
     * 商品比价搜索
     * <p>
     * - 自动聚合同名商品
     * - 返回最低价
     * - 支持多平台（Rakuten / Yahoo）
     */
    List<CompareGroupDTO> compareGoods(QueryDTO queryDto);

}
