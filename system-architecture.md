# 极爱奶茶电商比价系统架构图

## 🏗️ 系统整体架构

```mermaid
graph TB
    A[前端应用<br/>React/Vite<br/>Port: 3000] --> B[后端API网关<br/>Spring Boot<br/>Port: 9090]
    
    B --> C[认证授权层]
    B --> D[业务逻辑层]
    B --> E[数据访问层]
    
    C --> F[JWT Token拦截器]
    C --> G[权限验证]
    
    D --> H[用户服务]
    D --> I[商品服务]
    D --> J[比价服务]
    D --> K[投稿服务]
    D --> L[评论服务]
    
    E --> M[TiDB Cloud数据库]
    E --> N[Druid连接池]
    E --> O[MyBatis Plus ORM]
    
    B --> P[第三方API集成]
    P --> Q[乐天市场API]
    P --> R[Yahoo购物API]
    
    B --> S[实时通信]
    S --> T[WebSocket服务]
    
    U[配置管理] --> B
    V[日志监控] --> B
```

## 📊 数据库设计图

```mermaid
erDiagram
    USER ||--o{ DISCLOSURE : "1:N"
    USER ||--o{ COMMENT : "1:N"
    USER ||--o{ NOTIFICATION : "1:N"
    DISCLOSURE ||--o{ COMMENT : "1:N"
    GOODS ||--o{ DISCLOSURE : "1:N"
    
    USER {
        BIGINT ID PK
        VARCHAR NAME
        VARCHAR PASSWORD
        VARCHAR NICKNAME
        VARCHAR OPENID
        VARCHAR PHONE
        TIMESTAMP create_time
        TIMESTAMP UPDATE_TIME
    }
    
    GOODS {
        BIGINT GOODS_ID PK
        VARCHAR GOODS_NAME
        DOUBLE GOODS_PRICE
        VARCHAR GOODS_LINK
        VARCHAR IMG_URL
        INTEGER MALL_TYPE
        BIGINT AUTHOR
        TIMESTAMP CREATE_TIME
        TIMESTAMP UPDATE_TIME
    }
    
    DISCLOSURE {
        BIGINT DISCLOSURE_ID PK
        BIGINT GOODS_ID FK
        BIGINT AUTHOR FK
        VARCHAR TITLE
        TEXT CONTENT
        DECIMAL DISCLOSURE_PRICE
        TEXT IMG_URL
        VARCHAR LINK
        INTEGER STATUS
        TIMESTAMP CREATE_TIME
    }
    
    COMMENT {
        BIGINT ID PK
        BIGINT DISCLOSURE_ID FK
        BIGINT AUTHOR FK
        BIGINT PARENT_ID
        TEXT CONTENT
        INTEGER STATUS
        TIMESTAMP CREATE_TIME
    }
    
    NOTIFICATION {
        BIGINT ID PK
        BIGINT USER_ID FK
        VARCHAR TITLE
        TEXT CONTENT
        INTEGER IS_READ
        TIMESTAMP CREATE_TIME
    }
```

## 🔧 技术栈配置图

```mermaid
graph LR
    A[前端技术栈] --> B[React 18.x]
    A --> C[TypeScript]
    A --> D[Vite构建工具]
    A --> E[Axios HTTP客户端]
    
    F[后端技术栈] --> G[Spring Boot 2.3.x]
    F --> H[MyBatis Plus 3.5.x]
    F --> I[Druid连接池 1.2.x]
    F --> J[MySQL Connector 8.0.x]
    
    K[安全认证] --> L[JWT Token]
    K --> M[BCrypt加密]
    K --> N[Spring Security Crypto]
    
    O[第三方集成] --> P[乐天市场API]
    O --> Q[Yahoo购物API]
    O --> R[Knife4j Swagger]
    
    S[部署环境] --> T[TiDB Cloud]
    S --> U[Docker容器化]
    S --> V[Render云部署]
```

## 🌐 网络拓扑图

```mermaid
graph TD
    A[用户浏览器] --> B[Nginx反向代理]
    B --> C[前端应用 Port 3000]
    B --> D[后端API Port 9090]
    
    D --> E[TiDB Cloud数据库]
    E --> F[AWS Tokyo Region]
    
    D --> G[乐天API]
    D --> H[Yahoo API]
    
    I[监控告警] --> D
    I --> C
    I --> E
    
    J[CDN加速] --> C
    K[SSL证书] --> B
```

## 📱 功能模块图

```mermaid
graph TD
    A[用户功能模块] --> B[用户注册/登录]
    A --> C[个人信息管理]
    A --> D[商品搜索]
    A --> E[价格比较]
    
    F[社区功能模块] --> G[商品投稿]
    F --> H[评论互动]
    F --> I[通知系统]
    F --> J[点赞收藏]
    
    K[管理功能模块] --> L[投稿审核]
    K --> M[用户管理]
    K --> N[数据统计]
    
    O[系统功能模块] --> P[API文档]
    O --> Q[日志管理]
    O --> R[配置管理]
    O --> S[健康检查]
```

## ⚡ 数据流向图

```mermaid
sequenceDiagram
    participant Client as 客户端
    participant Frontend as 前端应用
    participant Gateway as API网关
    participant Service as 业务服务
    participant Database as 数据库
    participant External as 第三方API
    
    Client->>Frontend: 用户操作请求
    Frontend->>Gateway: HTTP API调用
    Gateway->>Service: 业务逻辑处理
    Service->>Database: 数据持久化
    Service->>External: 调用第三方API
    External-->>Service: 返回API数据
    Database-->>Service: 返回查询结果
    Service-->>Gateway: 处理结果
    Gateway-->>Frontend: API响应
    Frontend-->>Client: 页面更新
```

## 🛡️ 安全架构图

```mermaid
graph TD
    A[安全防护层] --> B[JWT Token验证]
    A --> C[CORS跨域控制]
    A --> D[SQL注入防护]
    A --> E[XSS攻击防护]
    A --> F[CSRF防护]
    
    G[数据安全] --> H[密码BCrypt加密]
    G --> I[敏感信息脱敏]
    G --> J[数据传输加密]
    G --> K[访问日志审计]
    
    L[API安全] --> M[接口限流]
    L --> N[权限分级控制]
    L --> O[API签名验证]
    L --> P[请求频率限制]
```

## 📈 性能优化图

```mermaid
graph TD
    A[性能优化策略] --> B[数据库优化]
    A --> C[缓存策略]
    A --> D[前端优化]
    A --> E[网络优化]
    
    B --> F[索引优化]
    B --> G[查询优化]
    B --> H[连接池配置]
    
    C --> I[Redis缓存]
    C --> J[本地缓存]
    C --> K[CDN加速]
    
    D --> L[代码分割]
    D --> M[懒加载]
    D --> N[图片压缩]
    
    E --> O[HTTP/2]
    E --> P[Gzip压缩]
    E --> Q[资源合并]
```

## 🚀 部署架构图

```mermaid
graph TD
    A[开发环境] --> B[本地Docker]
    A --> C[IntelliJ IDEA]
    A --> D[Node.js开发服务器]
    
    E[测试环境] --> F[Test TiDB实例]
    E --> G[Jenkins CI/CD]
    E --> H[自动化测试]
    
    I[生产环境] --> J[Render云平台]
    I --> K[TiDB Cloud正式库]
    I --> L[域名解析配置]
    I --> M[SSL证书部署]
    I --> N[监控告警系统]
    
    O[备份策略] --> P[数据库定期备份]
    O --> Q[代码版本控制]
    O --> R[配置文件管理]
```

这个架构图展示了系统的完整技术栈、数据流向、安全防护和部署策略，可以帮助您更好地理解和维护整个电商比价系统。