// 📦 包声明 - 定义当前类所属的包路径
package com.wray.hjzdm.service.impl;

// 📋 导入Java集合框架ArrayList类
import java.util.ArrayList;
// 🕐 导入Java日期时间类
import java.util.Date;
// 📋 导入Java集合框架List接口
import java.util.List;

// 🪵 导入Lombok日志注解，用于简化日志记录
import lombok.extern.slf4j.Slf4j;

// 🧠 导入Spring框架自动装配注解
import org.springframework.beans.factory.annotation.Autowired;
// 🏷️ 导入Spring框架服务组件注解
import org.springframework.stereotype.Service;

// 🔍 导入MyBatis-Plus Lambda查询包装器
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
// 🏗️ 导入MyBatis-Plus基础服务实现类
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;

// 🔐 导入上下文工具类，用于获取当前登录用户信息
import com.wray.hjzdm.common.BaseContext;
// ⚠️ 导入自定义业务异常类
import com.wray.hjzdm.common.BizException;

// 📝 注释说明：CommentConverter导入已被移除（未使用）
// import com.wray.hjzdm.converter.CommentConverter;

// 📄 导入评论数据传输对象
import com.wray.hjzdm.dto.CommentDTO;
// 🏢 导入评论实体类
import com.wray.hjzdm.entity.Comment;
// 📰 导入投稿实体类
import com.wray.hjzdm.entity.Disclosure;
// 🗃️ 导入评论数据访问层接口
import com.wray.hjzdm.mapper.CommentMapper;
// ⚙️ 导入评论服务接口
import com.wray.hjzdm.service.CommentService;
// 📰 导入投稿服务接口
import com.wray.hjzdm.service.DisclosureService;
// 🏷️ 标记此类为Spring服务组件，由Spring容器管理
@Service
// 🪵 启用Lombok日志功能，可通过log变量记录日志
@Slf4j
// 🏗️ 评论服务实现类，继承MyBatis-Plus基础服务并实现自定义接口
public class CommentServiceImpl extends ServiceImpl<CommentMapper, Comment> implements CommentService {

    // 📝 注释说明：CommentConverter自动装配已被移除（未使用）
    // @Autowired
    // private CommentConverter commentConverter;

    // 🔧 自动注入投稿服务，用于关联查询投稿信息
    @Autowired
    private DisclosureService disclosureService;

    /**
     * 📝 提交评论的核心方法
     * 功能：处理用户提交的新评论，包括内容过滤、数据设置和数据库保存
     * @param comment 评论实体对象，包含评论的基本信息
     * @return boolean 保存成功返回true，失败返回false
     */
    @Override
    public boolean submitComment(Comment comment) {
        // 👤 获取当前登录用户的ID
        Long currentId = BaseContext.getCurrentId();
        // 🛡️ 安全检查：如果用户未登录则抛出异常
        if (currentId == null) {
            throw new BizException("未登录");
        }
        
        // 📊 记录评论提交的日志信息，便于调试追踪
        log.info("Submitting comment: disclosureId={}, parentId={}, content={}", 
                comment.getDisclosureId(), comment.getParentId(), comment.getContent());
        
        // 🧹 内容过滤处理：对评论内容进行敏感词过滤
        String content = comment.getContent();
        if (content != null && !content.isEmpty()) {
            // 🔍 调用过滤方法处理评论内容
            comment.setContent(filterContent(content));
        }
        
        // ⏰ 设置评论创建时间为当前系统时间
        comment.setCreateTime(Date.from(java.time.Instant.now()));
        // 👤 设置评论作者为当前登录用户
        comment.setAuthor(currentId);
        // ✅ 设置评论状态为1（正常显示状态）
        comment.setStatus(1);
        
        // 💾 调用Mapper层方法将评论插入数据库
        int rows = this.baseMapper.insertComment(comment);
        // 📊 记录插入结果的日志信息
        log.info("Insert result: rows={}, generatedId={}", rows, comment.getId());
        
        // 🔍 诊断验证：确认数据是否正确保存到数据库
        if (comment.getId() != null) {
            // 🔄 重新查询刚插入的数据进行验证
            Comment saved = this.baseMapper.selectById(comment.getId());
            log.info("Diagnostic - SelectById: {}", saved);
            
            // 📋 查询该投稿下的所有评论数量
            List<CommentDTO> list = this.baseMapper.queryComment(comment.getDisclosureId());
            log.info("Diagnostic - QueryByDisclosureId size: {}", list != null ? list.size() : "null");
        }
        
        // ✅ 返回插入结果：影响行数大于0表示成功
        return rows > 0;
    }

    /**
     * 📋 获取指定投稿的所有评论列表
     * 功能：查询指定投稿下的所有评论，并标记每条评论的归属关系
     * @param disclosureId 投稿ID
     * @return List<CommentDTO> 评论列表，包含归属标识信息
     */
    @Override
    public List<CommentDTO> getCommentList(Long disclosureId) {
        // 👤 获取当前登录用户ID
        Long currentId = BaseContext.getCurrentId();
        
        // 📰 查询关联的投稿信息，用于判断投稿者身份
        Disclosure disclosure = disclosureService.getDisclosure(disclosureId);
        // 🎯 获取投稿者的用户ID（作者ID）
        Long publisherId = disclosure != null ? disclosure.getAuthor() : null;

        // 🗃️ 从数据库查询指定投稿的所有评论
        List<CommentDTO> comments = this.baseMapper.queryComment(disclosureId);
        // 📊 记录查询到的评论数量
        log.info("Found {} comments for disclosureId {}", comments != null ? comments.size() : 0, disclosureId);
        
        // 🛡️ 安全检查：如果查询结果为空则返回空列表
        if (comments == null) {
            return new ArrayList<>();
        }
        
        // 📊 记录所有权检查的日志信息
        log.info("Checking ownership - Current User ID: {}", currentId);
        
        // 🔁 遍历所有评论，为每条评论设置归属标识
        comments.forEach(comment -> {
            // 👤 获取当前评论的作者ID
            Long authorId = comment.getAuthor();
            // 📊 调试日志（已注释）：记录评论详细信息
            // log.info("Comment ID: {}, Author ID: {}, Current User ID: {}", comment.getId(), authorId, currentId);
            
            // 🔍 判断当前用户是否为评论作者
            if (currentId != null && authorId != null && authorId.equals(currentId)) {
                // 🏷️ 设置owner标识为true，表示当前用户是该评论的作者
                comment.setOwner(true);
            }
            
            // 🔍 判断评论作者是否为投稿发布者
            if (publisherId != null && authorId != null && authorId.equals(publisherId)) {
                // 🏷️ 设置publisher标识为true，表示该评论来自投稿者
                comment.setPublisher(true);
            }
        });
        
        // 📤 返回处理完成的评论列表
        return comments;
    }
    /**
     * 🗑️ 删除评论的方法
     * 功能：软删除指定ID的评论及其相关的子评论
     * 采用软删除策略：将状态设置为2而不是物理删除
     * @param commentId 要删除的评论ID
     */
    @Override
    public void delComment(Long commentId) {
        // 📊 记录删除操作开始的日志
        log.info("Attempting to delete commentId: {}", commentId);
        
        // 👤 获取当前登录用户ID
        Long currentId = BaseContext.getCurrentId();
        // 📊 记录当前用户信息
        log.info("Current userId: {}", currentId);

        // 🛡️ 安全检查：如果用户未登录则抛出异常
        if (currentId == null) {
            throw new BizException("未登录");
        }

        // 🔍 根据ID查询要删除的评论信息
        Comment comment = this.getById(commentId);
        // 📊 记录查询到的评论信息
        log.info("Found comment: {}", comment);

        // 🛡️ 安全检查：确保评论存在
        if (comment != null) {
            // 📊 记录评论作者和当前用户信息用于权限验证
            log.info("Comment author: {}, Current user: {}", comment.getAuthor(), currentId);
            
            // 🔍 权限验证：只有评论作者才能删除自己的评论
            if (currentId.equals(comment.getAuthor())) {
                // 🗑️ 删除主逻辑：软删除该评论本身
                // 将评论状态设置为2（已删除状态）
                boolean updatedSelf = this.update(new com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper<Comment>()
                        .set(Comment::getStatus, 2)  // 设置状态为已删除
                        .eq(Comment::getId, commentId));  // 条件：ID等于要删除的评论ID
                // 📊 记录自我删除结果
                log.info("Delete self result: {}", updatedSelf);

                // 🔗 级联删除子评论（如果是父评论的话）
                // 逻辑说明：如果该评论是某个回复的父评论，那么这些子回复也要被标记为删除
                // 注意事项：这里不需要检查parent_id是否为null，
                // 因为即使是子评论，只要没有以其为parent的其他评论，
                // 这个update就只会影响0行，不会报错
                boolean updatedChildren = this.update(new com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper<Comment>()
                        .set(Comment::getStatus, 2)  // 设置状态为已删除
                        .eq(Comment::getParentId, commentId));  // 条件：parent_id等于要删除的评论ID
                // 📊 记录子评论删除结果
                log.info("Delete children result: {}", updatedChildren);
            } else {
                // ⚠️ 权限不足警告日志
                log.warn("Permission denied. Author: {}, User: {}", comment.getAuthor(), currentId);
                // 🚫 抛出权限异常
                throw new BizException("无权删除");
            }
        } else {
            // ⚠️ 评论不存在警告日志
            log.warn("Comment not found for id: {}", commentId);
            // 🔄 幂等性设计：即使找不到评论也不报错，视为删除成功
            // 这样可以避免重复删除操作时报错
        }
    }

    /**
     * 🚫 内容过滤方法
     * 功能：过滤评论内容中的敏感词汇，将其替换为星号(*)
     * 支持大小写不敏感的过滤
     * @param content 原始评论内容
     * @return String 过滤后的评论内容
     */
    private String filterContent(String content) {
        // 🚫 定义敏感词汇数组
        String[] words = new String[] {
                "傻逼",    // 中文脏话
                "SB",     // 英文缩写脏话
                "sb",     // 英文小写脏话
                "妈的",    // 中文脏话
                "操你",    // 中文中等脏话
                "fuck",   // 英文脏话
                "shit",   // 英文脏话
                "死ね"     // 日文脏话
        };
        
        // 🔄 初始化结果字符串为原始内容
        String result = content;
        
        // 🔁 遍历所有敏感词汇进行过滤
        for (String w : words) {
            // 🛡️ 安全检查：跳过空值或空字符串
            if (w == null || w.isEmpty()) {
                continue;
            }
            
            // 🔨 构建替换字符串（与敏感词等长的星号）
            String replacement = buildMask(w.length());
            
            // 🔄 替换原文中的敏感词
            result = result.replace(w, replacement);
            
            // 🔤 处理小写形式的敏感词
            String lowerWord = w.toLowerCase();
            // 🔤 处理大写形式的敏感词
            String upperWord = w.toUpperCase();
            
            // 🔁 如果原词与小写形式不同，则替换小写形式
            if (!w.equals(lowerWord)) {
                result = result.replace(lowerWord, replacement);
            }
            
            // 🔁 如果原词与大写形式不同，则替换大写形式
            if (!w.equals(upperWord)) {
                result = result.replace(upperWord, replacement);
            }
        }
        
        // 📤 返回过滤后的内容
        return result;
    }

    /**
     * 🔨 构建掩码字符串
     * 功能：根据指定长度构建相应长度的星号字符串
     * 用于替换敏感词汇
     * @param len 掩码长度
     * @return String 由星号组成的字符串
     */
    private String buildMask(int len) {
        // 🏗️ 创建StringBuilder用于高效字符串拼接
        StringBuilder sb = new StringBuilder();
        
        // 🔁 循环添加指定数量的星号
        for (int i = 0; i < len; i++) {
            sb.append("*");  // 添加一个星号
        }
        
        // 📤 返回构建完成的掩码字符串
        return sb.toString();
    }
}
