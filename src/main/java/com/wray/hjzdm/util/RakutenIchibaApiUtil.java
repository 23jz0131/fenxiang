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
 * 🛒 乐天市场API工具类
 * 负责调用乐天市场的商品搜索API
 * 就像一个专门对接乐天的客服代表
 */
@Component
public class RakutenIchibaApiUtil {
    
    /**
     * 📝 日志记录器
     * 记录API调用的详细过程，方便排查问题
     */
    private static final Logger logger = LoggerFactory.getLogger(RakutenIchibaApiUtil.class);
    
    /**
     * 🔑 乐天API的应用ID
     * 相当于访问乐天API的门票
     * 从配置文件application.yaml中读取
     */
    @Value("${rakuten.app-id:#{null}}")
    private String appId;
    
    /**
     * 🤝 乐天联盟ID（可选）
     * 用于跟踪推广效果
     */
    @Value("${rakuten.affiliate-id:#{null}}")
    private String affiliateId;
    
    /**
     * 🌐 乐天API的基础URL
     * 固定不变的API入口地址
     */
    private static final String RAKUTEN_API_URL = "https://app.rakuten.co.jp/services/api/IchibaItem/Search/20170706";
    
    /**
     * 搜索乐天商品
     */
    public List<Goods> searchGoods(String keyword, int maxResults) {
        List<Goods> goodsList = new ArrayList<>();
        
        if (appId == null || appId.isEmpty()) {
            logger.warn("Rakuten API App ID not configured");
            return goodsList;
        }
        
        try {
            String encodedKeyword = URLEncoder.encode(keyword, StandardCharsets.UTF_8.toString());
            StringBuilder urlBuilder = new StringBuilder(RAKUTEN_API_URL);
            urlBuilder.append("?applicationId=").append(appId);
            urlBuilder.append("&keyword=").append(encodedKeyword);
            urlBuilder.append("&hits=").append(maxResults);
            urlBuilder.append("&format=json");
            
            if (affiliateId != null && !affiliateId.isEmpty()) {
                urlBuilder.append("&affiliateId=").append(affiliateId);
            }
            
            String url = urlBuilder.toString();
            logger.info("Rakuten API 请求URL: {}", url);
            
            HttpsURLConnection connection = (HttpsURLConnection) new java.net.URL(url).openConnection();
            connection.setRequestMethod("GET");
            connection.setRequestProperty("User-Agent", "Mozilla/5.0");
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(15000);
            
            int responseCode = connection.getResponseCode();
            logger.info("Rakuten API 响应状态码: {}", responseCode);
            
            if (responseCode == 200) {
                // 尝试检测实际编码
                String contentType = connection.getContentType();
                String charset = "UTF-8"; // 默认UTF-8
                
                // 从Content-Type头中提取字符集
                if (contentType != null && contentType.contains("charset=")) {
                    String[] parts = contentType.split("charset=");
                    if (parts.length > 1) {
                        charset = parts[1].split(";")[0].trim();
                    }
                }
                
                logger.info("检测到响应编码: {}", charset);
                BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), charset));
                StringBuilder response = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    response.append(line);
                }
                reader.close();
                
                String jsonResponse = response.toString();
                logger.info("Rakuten API 响应长度: {} 字符", jsonResponse.length());
                
                // 解析JSON响应
                JSONObject jsonObject = JSON.parseObject(jsonResponse);
                
                if (jsonObject.containsKey("Items")) {
                    com.alibaba.fastjson2.JSONArray itemsArray = jsonObject.getJSONArray("Items");
                    logger.info("Rakuten API 返回商品数: {}", itemsArray.size());
                    
                    for (int i = 0; i < itemsArray.size() && goodsList.size() < maxResults; i++) {
                        try {
                            JSONObject itemObj = itemsArray.getJSONObject(i);
                            if (itemObj.containsKey("Item")) {
                                JSONObject item = itemObj.getJSONObject("Item");
                                
                                // 检查必要字段
                                if (item.getString("itemName") != null && 
                                    item.getString("itemUrl") != null && 
                                    item.getString("itemPrice") != null) {
                                    
                                    Goods goods = new Goods();
                                    goods.setGoodsName(item.getString("itemName"));
                                    goods.setGoodsPrice(Double.parseDouble(item.getString("itemPrice")));
                                    goods.setGoodsLink(item.getString("itemUrl"));
                                    goods.setImgUrl(item.getString("mediumImageUrls") != null ? 
                                        extractImageUrl(item.getJSONArray("mediumImageUrls")) : "");
                                    goods.setMallType(10); // 乐天平台标识
                                    
                                    // 设置其他字段
                                    goods.setGoodsId(System.currentTimeMillis() + i + 10000);
                                    goods.setCreateTime(new java.util.Date());
                                    
                                    goodsList.add(goods);
                                    logger.debug("添加乐天商品: {} - ¥{}", 
                                        goods.getGoodsName(), goods.getGoodsPrice());
                                }
                            }
                        } catch (Exception e) {
                            logger.warn("解析乐天商品数据时出错: {}", e.getMessage());
                        }
                    }
                }
            } else {
                logger.error("Rakuten API 请求失败，状态码: {}", responseCode);
            }
            
        } catch (Exception e) {
            logger.error("调用乐天API时发生异常: ", e);
        }
        
        logger.info("乐天搜索完成，找到 {} 个商品", goodsList.size());
        return goodsList;
    }
    
    /**
     * 🖼️ 从图片URL数组中提取第一张图片的方法
     * @param imageUrls 图片URL数组
     * @return 第一张图片的URL地址
     * 
     * 说明：乐天API返回的图片是一个数组，我们只需要第一张
     */
    private String extractImageUrl(com.alibaba.fastjson2.JSONArray imageUrls) {
        try {
            // 检查数组是否有效且不为空
            if (imageUrls != null && imageUrls.size() > 0) {
                // 获取第一个图片对象
                JSONObject firstImage = imageUrls.getJSONObject(0);
                // 返回图片URL
                return firstImage.getString("imageUrl");
            }
        } catch (Exception e) {
            logger.warn("提取图片URL时出错: {}", e.getMessage());
        }
        return "";  // 出错时返回空字符串
    }
}