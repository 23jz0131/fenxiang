package com.wray.hjzdm.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wray.hjzdm.common.BaseContext;
import com.wray.hjzdm.common.Result;
import com.wray.hjzdm.dto.CompareGroupDTO;
import com.wray.hjzdm.dto.OperateDTO;
import com.wray.hjzdm.dto.QueryDTO;
import com.wray.hjzdm.entity.Goods;
import com.wray.hjzdm.service.GoodsService;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.alibaba.fastjson2.JSON;

import java.util.List;
import java.util.Set;
import java.util.Collections;

@RestController
@RequestMapping("/goods")
@Slf4j
public class GoodsController {

    @Autowired
    private GoodsService goodsService;



    /* ================= 基础功能 ================= */

    @PostMapping("/add")
    public Result<Boolean> add(@RequestBody Goods goods) {
        return Result.success(goodsService.add(goods));
    }

    @PostMapping("/addAndReturn")
    public Result<Goods> addAndReturn(@RequestBody Goods goods) {
        log.info("Received addAndReturn request: {}", JSON.toJSONString(goods));
        boolean ok = goodsService.add(goods);
        if (!ok) {
            return Result.error("新增失败");
        }
        return Result.success(goods);
    }

    @PostMapping("/search")
    public Result<List<Goods>> search(@RequestBody QueryDTO queryDto) {
        return Result.success(goodsService.queryGoods(queryDto));
    }

    @GetMapping("/detail")
    public Result<Goods> detail(@RequestParam Long goodsId) {

        return Result.success(goodsService.queryGoodsDetail(goodsId));
    }

    @GetMapping("/searchByName")
    public Result<List<Goods>> searchByName(@RequestParam String query) {
        return Result.success(goodsService.queryGoodsByName(query));
    }





    /* ================= 我的 ================= */

    @PostMapping("/myGoods")
    public Result<List<Goods>> myGoods(@RequestBody QueryDTO dto) {
        return Result.success(goodsService.queryMyGoods(dto));
    }



    @DeleteMapping("/delete")
    public Result<Boolean> delete(@RequestParam Long goodsId) {
        return Result.success(goodsService.delete(goodsId));
    }

    /* ================= 审核 ================= */

    @PostMapping("/audit/pass")
    public Result<Boolean> auditPass(@RequestParam Long goodsId) {
        return Result.success(goodsService.auditPass(goodsId));
    }

    @PostMapping("/audit/reject")
    public Result<Boolean> auditReject(@RequestParam Long goodsId) {
        return Result.success(goodsService.auditReject(goodsId));
    }

    /* ================= 分页查询 ================= */

    @PostMapping("/page")
    public Result<Page<Goods>> page(@RequestBody QueryDTO dto) {
        return Result.success(goodsService.queryByCondition(dto));
    }

    @PostMapping("/pageAll")
    public Result<Page<Goods>> pageAll(@RequestBody QueryDTO dto) {
        return Result.success(goodsService.queryAllGoods(dto));
    }

    /* ================= 🔥 比价核心接口 ================= */

    /**
     * 🔥 商品比价搜索（Rakuten + Yahoo）
     */
    @PostMapping("/compare")
    public Result<List<CompareGroupDTO>> compare(@RequestBody QueryDTO queryDto) {
        log.info("========== 接收到比价搜索请求 ==========");
        log.info("搜索关键词: {}", queryDto.getQuery());
        try {
            List<CompareGroupDTO> list = goodsService.compareGoods(queryDto);
            log.info("========== 比价搜索处理完成 ==========");
            return Result.success(list);
        } catch (Exception e) {
            log.error("Compare search failed", e);
            return Result.success(Collections.emptyList());
        }
    }
}
