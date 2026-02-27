package com.wray.hjzdm.controller;

import com.alibaba.fastjson2.JSON;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wray.hjzdm.common.Result;
import com.wray.hjzdm.dto.CompareGroupDTO;
import com.wray.hjzdm.dto.QueryDTO;
import com.wray.hjzdm.entity.Goods;
import com.wray.hjzdm.service.GoodsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

/**
 * 🏠 商品控制器
 * 负责处理所有商品相关的API请求
 * 就像一个快递分拣中心，把前端的请求分发给对应的业务处理部门
 */
@RestController
@RequestMapping("/goods")
@Slf4j
public class GoodsController {

    /**
     * 📦 商品服务对象
     * 相当于业务处理部门的负责人
     * 具体的业务逻辑都交给它去处理
     */
    @Autowired
    private GoodsService goodsService;



    /* ================= 基础功能 ================= */

    /**
     * ➕ 添加商品接口
     * 前端调用这个接口来新增商品
     * 参数：商品信息（Goods对象）
     * 返回：是否添加成功（true/false）
     */
    @PostMapping("/add")
    public Result<Boolean> add(@RequestBody Goods goods) {
        // 让商品服务部门处理添加商品的业务
        return Result.success(goodsService.add(goods));
    }

    /**
     * ➕ 添加商品并返回完整信息
     * 和上面类似，但会返回完整的商品对象
     * 适用于需要立即看到新商品详情的场景
     */
    @PostMapping("/addAndReturn")
    public Result<Goods> addAndReturn(@RequestBody Goods goods) {
        // 记录日志：收到添加请求
        log.info("Received addAndReturn request: {}", JSON.toJSONString(goods));
        
        // 让商品服务部门处理添加业务
        boolean ok = goodsService.add(goods);
        
        // 如果添加失败，返回错误信息
        if (!ok) {
            return Result.error("新增失败");
        }
        
        // 添加成功，返回商品对象
        return Result.success(goods);
    }

    /**
     * 🔍 商品搜索接口
     * 前端搜索商品时调用这个接口
     * 参数：搜索条件（QueryDTO对象）
     * 返回：搜索到的商品列表
     */
    @PostMapping("/search")
    public Result<List<Goods>> search(@RequestBody QueryDTO queryDto) {
        // 让商品服务部门处理搜索业务
        return Result.success(goodsService.queryGoods(queryDto));
    }

    /**
     * 📋 商品详情接口
     * 点击商品查看详细信息时调用
     * 参数：商品ID
     * 返回：单个商品的详细信息
     */
    @GetMapping("/detail")
    public Result<Goods> detail(@RequestParam Long goodsId) {
        // 让商品服务部门根据商品ID查询详细信息
        return Result.success(goodsService.queryGoodsDetail(goodsId));
    }

    /**
     * 🔎 按名称搜索商品
     * 特殊的搜索方式，按商品名称精确搜索
     * 参数：搜索关键词
     * 返回：匹配的商品列表
     */
    @GetMapping("/searchByName")
    public Result<List<Goods>> searchByName(@RequestParam String query) {
        return Result.success(goodsService.queryGoodsByName(query));
    }





    /* ================= 我的 ================= */

    /**
     * 👤 我的商品列表
     * 用户查看自己发布的商品
     * 参数：分页条件
     * 返回：当前用户发布的商品列表
     */
    @PostMapping("/myGoods")
    public Result<List<Goods>> myGoods(@RequestBody QueryDTO dto) {
        return Result.success(goodsService.queryMyGoods(dto));
    }

    /**
     * 🗑️ 删除商品
     * 用户删除自己的商品
     * 参数：商品ID
     * 返回：是否删除成功
     */
    @DeleteMapping("/delete")
    public Result<Boolean> delete(@RequestParam Long goodsId) {
        return Result.success(goodsService.delete(goodsId));
    }

    /* ================= 审核 ================= */

    /**
     * ✅ 审核通过
     * 管理员审核商品通过
     * 参数：商品ID
     * 返回：是否审核成功
     */
    @PostMapping("/audit/pass")
    public Result<Boolean> auditPass(@RequestParam Long goodsId) {
        return Result.success(goodsService.auditPass(goodsId));
    }

    /**
     * ❌ 审核拒绝
     * 管理员审核商品拒绝
     * 参数：商品ID
     * 返回：是否审核成功
     */
    @PostMapping("/audit/reject")
    public Result<Boolean> auditReject(@RequestParam Long goodsId) {
        return Result.success(goodsService.auditReject(goodsId));
    }

    /* ================= 分页查询 ================= */

    /**
     * 📊 分页查询商品
     * 用于主页"查看更多"等功能
     * 参数：分页查询条件
     * 返回：分页后的商品列表
     */
    @PostMapping("/page")
    public Result<Page<Goods>> page(@RequestBody QueryDTO dto) {
        return Result.success(goodsService.queryByCondition(dto));
    }

    /**
     * 📈 查询所有商品（分页）
     * 类似上面，但查询所有商品
     */
    @PostMapping("/pageAll")
    public Result<Page<Goods>> pageAll(@RequestBody QueryDTO dto) {
        return Result.success(goodsService.queryAllGoods(dto));
    }

    /* ================= 🔥 比价核心接口 ================= */

    /**
     * ⚖️ 商品比价搜索（核心功能！）
     * 主页人气商品、比价页面都用这个接口
     * 参数：搜索关键词
     * 返回：比价结果（包含乐天和Yahoo的价格对比）
     * 
     * 工作流程：
     * 1. 调用乐天API获取商品数据
     * 2. 调用Yahoo API获取商品数据  
     * 3. 对比价格，找出最低价
     * 4. 返回整理好的比价结果
     */
    @PostMapping("/compare")
    public Result<List<CompareGroupDTO>> compare(@RequestBody QueryDTO queryDto) {
        log.info("========== 接收到比价搜索请求 ==========");
        log.info("搜索关键词: {}", queryDto.getQuery());
        try {
            // 让商品服务部门处理比价业务
            List<CompareGroupDTO> list = goodsService.compareGoods(queryDto);
            log.info("========== 比价搜索处理完成 ==========");
            return Result.success(list);
        } catch (Exception e) {
            log.error("Compare search failed", e);
            // 出错时返回空列表
            return Result.success(Collections.emptyList());
        }
    }
}
