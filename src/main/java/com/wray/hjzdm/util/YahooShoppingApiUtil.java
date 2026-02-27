package com.wray.hjzdm.util;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.wray.hjzdm.entity.Goods;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.net.ssl.HttpsURLConnection;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * 🛒 Yahoo购物API工具类
 * 负责调用Yahoo购物的商品搜索API
 * 就像一个专门对接Yahoo的客服代表
 */
@Component
public class YahooShoppingApiUtil {
    
    /**
     * 📝 日志记录器
     * 记录API调用的详细过程
     */
    private static final Logger logger = LoggerFactory.getLogger(YahooShoppingApiUtil.class);
    
    /**
     * 🔑 Yahoo API的客户端ID
     * 访问Yahoo API的凭证
     * 从配置文件中读取
     */
    @Value("${yahoo.client-id:#{null}}")
    private String clientId;
    
    /**
     * 🌐 Yahoo API的基础URL
     * 固定的API入口地址
     */
    private static final String YAHOO_API_URL = "https://shopping.yahooapis.jp/ShoppingWebService/V3/itemSearch";
    
    /**
     * 🔍 搜索Yahoo商品的主要方法
     * @param keyword 要搜索的关键词
     * @param maxResults 最多返回多少个商品
     * @return 商品列表
     * 
     * 工作流程：
     * 1. 检查API配置
     * 2. 构建请求URL（使用字符串格式化）
     * 3. 发送HTTPS请求
     * 4. 处理响应（特别注意错误检查）
     * 5. 解析商品数据
     * 6. 处理复杂的图片URL格式
     */
    public List<Goods> searchGoods(String keyword, int maxResults) {
        // 准备商品列表
        List<Goods> goodsList = new ArrayList<>();
        
        // 检查Client ID配置
        if (clientId == null || clientId.isEmpty()) {
            logger.warn("雅虎API的Client ID没有配置");
            return goodsList;
        }
        
        try {
            // 编码搜索关键词
            String encodedKeyword = URLEncoder.encode(keyword, StandardCharsets.UTF_8.toString());
            
            // 构建请求URL（使用字符串格式化，更简洁）
            String url = String.format("%s?appid=%s&query=%s&start=1&results=%d&format=json",
                    YAHOO_API_URL, clientId, encodedKeyword, maxResults);
            
            logger.info("准备请求雅虎API: {}", url);
            
            // 建立HTTPS连接
            HttpsURLConnection connection = (HttpsURLConnection) new java.net.URL(url).openConnection();
            connection.setRequestMethod("GET");
            connection.setRequestProperty("User-Agent", "Mozilla/5.0");
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(15000);
            
            // 获取响应状态码
            int responseCode = connection.getResponseCode();
            logger.info("雅虎API返回状态码: {}", responseCode);
            
            // 如果请求成功
            if (responseCode == 200) {
                // 检测编码格式
                String contentType = connection.getContentType();
                String charset = "UTF-8";
                
                if (contentType != null && contentType.contains("charset=")) {
                    String[] parts = contentType.split("charset=");
                    if (parts.length > 1) {
                        charset = parts[1].split(";")[0].trim();
                    }
                }
                
                logger.info("检测到响应编码: {}", charset);
                
                // 读取响应内容
                BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), charset));
                StringBuilder response = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    response.append(line);
                }
                reader.close();
                
                String jsonResponse = response.toString();
                logger.info("雅虎API响应长度: {} 字符", jsonResponse.length());
                
                // 解析JSON响应
                JSONObject jsonObject = JSON.parseObject(jsonResponse);
                
                // 🚨 雅虎API特有的错误检查
                if (jsonObject.containsKey("Error")) {
                    logger.error("雅虎API错误: {}", jsonObject.getJSONObject("Error").getString("Message"));
                    return goodsList;  // 有错误就直接返回空列表
                }
                
                // 检查是否有商品数据
                if (jsonObject.containsKey("hits")) {
                    com.alibaba.fastjson2.JSONArray hitsArray = jsonObject.getJSONArray("hits");
                    logger.info("雅虎API返回了 {} 个商品", hitsArray.size());
                    
                    // 遍历商品数据
                    for (int i = 0; i < hitsArray.size() && goodsList.size() < maxResults; i++) {
                        try {
                            JSONObject hit = hitsArray.getJSONObject(i);
                            
                            // 检查必要字段（注意：雅虎的数据结构在hit层级）
                            if (hit.getString("name") != null && 
                                hit.getString("url") != null && 
                                hit.getString("price") != null) {
                                
                                // 创建商品对象
                                Goods goods = new Goods();
                                goods.setGoodsName(hit.getString("name"));      // 商品名称
                                goods.setGoodsPrice(Double.parseDouble(hit.getString("price"))); // 价格
                                goods.setGoodsLink(hit.getString("url"));       // 商品链接
                                
                                // 🎯 雅虎图片处理的特殊之处：
                                // 雅虎返回的image字段可能是对象也可能是字符串
                                String imgUrl = "";
                                if (hit.containsKey("image")) {
                                    Object imageObj = hit.get("image");
                                    if (imageObj instanceof JSONObject) {
                                        // 如果是对象格式，里面有small和medium字段
                                        JSONObject imageJson = (JSONObject) imageObj;
                                        imgUrl = imageJson.getString("medium") != null ? 
                                                imageJson.getString("medium") : 
                                                (imageJson.getString("small") != null ? 
                                                    imageJson.getString("small") : "");
                                    } else if (imageObj instanceof String) {
                                        // 如果是字符串格式，直接使用
                                        imgUrl = (String) imageObj;
                                    }
                                }
                                goods.setImgUrl(imgUrl);
                                
                                goods.setMallType(20); // 20表示雅虎平台
                                
                                // 设置其他字段
                                goods.setGoodsId(System.currentTimeMillis() + i);
                                goods.setCreateTime(new java.util.Date());
                                
                                // 添加到结果列表
                                goodsList.add(goods);
                                logger.debug("成功添加雅虎商品: {} - ¥{}", 
                                    goods.getGoodsName(), goods.getGoodsPrice());
                            }
                        } catch (Exception e) {
                            logger.warn("解析雅虎商品数据时出错: {}", e.getMessage());
                        }
                    }
                }
            } else {
                logger.error("雅虎API请求失败，状态码: {}", responseCode);
            }
            
        } catch (Exception e) {
            logger.error("调用雅虎API时发生异常: ", e);
        }
        
        logger.info("雅虎搜索完成，共找到 {} 个商品", goodsList.size());
        return goodsList;
    }
}