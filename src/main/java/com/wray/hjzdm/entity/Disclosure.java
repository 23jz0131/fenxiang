package com.wray.hjzdm.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <b>[disclosure]数据持久化对象</b>
 * <p>
 * 注意:此文件由框架自动生成-用户自定义可以使用扩展函数方式进行处理。
 * </p>
 *
 * @author makejava
 * @date 2024-04-23 21:28:44
 */
@Entity
@Table(name = "`DISCLOSURE`")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Disclosure implements Serializable {
    private static final long serialVersionUID = -34413042789873059L;

    /**
     * 投稿ID（主键，自增）
     * 系统唯一标识每个投稿记录
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DISCLOSURE_ID")
    @TableId(value = "DISCLOSURE_ID", type = IdType.AUTO)
    private Long disclosureId;

    /**
     * 关联商品ID（可选）
     * 用于关联系统商品库中的商品信息
     */
    @Column(name = "GOODS_ID")
    private Long goodsId;
    /**
     * 投稿作者ID
     * 关联用户表，标识投稿的创建者
     */
    @Column(name = "AUTHOR")
    private Long author;
    /**
     * 投稿创建时间
     * 记录投稿提交的具体时间戳
     */
    @Column(name = "CREATE_TIME")
    private Date createTime;
    /**
     * 投稿内容/商品描述
     * 用户对商品的详细描述、使用体验、优惠说明等
     */
    @Column(name = "CONTENT")
    private String content;
    /**
     * 商品爆料价格
     * 用户提供的商品优惠价格或发现的价格信息
     */
    @Column(name = "DISCLOSURE_PRICE")
    private Double disclosurePrice;

    /**
     * 商品图片URL
     * 存储商品图片链接，多个图片用逗号分隔
     * 支持最多4张图片上传
     */
    @Column(name = "IMG_URL")
    private String imgUrl;

    /**
     * 投稿标题/商品名称
     * 商品的品牌型号或简洁描述
     */
    @Column(name = "TITLE")
    private String title;

    /**
     * 商品购买链接
     * 指向商品购买页面的URL地址
     */
    @Column(name = "LINK")
    private String link;

    /**
     * 投稿审核状态
     * 0: 待审核（默认状态）
     * 1: 审核通过（公开显示）
     * 2: 审核拒绝（不显示）
     */
    @Column(name = "STATUS")
    private Integer status;


}