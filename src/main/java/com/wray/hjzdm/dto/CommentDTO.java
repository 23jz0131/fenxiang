package com.wray.hjzdm.dto;

import java.io.Serializable;
import java.util.Date;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 📝 评论数据传输对象
 * 用于前后端评论数据传输
 * 已根据实际功能需求精简字段
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class CommentDTO implements Serializable {
    private static final long serialVersionUID = 1340134495619369405L;
    
    /**
     * 评论id
     */
    private Long id;

    /**
     * 父级id（用于回复功能）
     */
    private Long parentId;

    /**
     * 投稿id（关联的投稿）
     */
    private Long disclosureId;
    
    /**
     * 评论内容
     */
    private String content;
    
    /**
     * 创建时间
     */
    private Date createTime;

    /**
     * 是否为当前用户创建
     */
    private Boolean owner = false;

    /**
     * 用户头像URL
     */
    private String avatarUrl;

    /**
     * 用户昵称
     */
    private String nickName;

    /**
     * 是否为投稿者评论
     */
    private Boolean publisher = false;

    /**
     * 作者ID
     */
    private Long author;

    /**
     * 状态：1-展现，2-已删除
     */
    private Integer status;
}
