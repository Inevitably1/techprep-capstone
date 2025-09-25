# Database initialization

-- Create database
create database if not exists techprep;

-- Use database
use techprep;

-- User table
create table if not exists user
(
    id           bigint auto_increment comment 'id' primary key,
    userAccount  varchar(256)                           not null comment 'Account',
    userPassword varchar(512)                           not null comment 'Password',
    unionId      varchar(256)                           null comment 'WeChat open platform id',
    mpOpenId     varchar(256)                           null comment 'Official account openId',
    userName     varchar(256)                           null comment 'User nickname',
    userAvatar   varchar(1024)                          null comment 'User avatar',
    userProfile  varchar(512)                           null comment 'User profile',
    userRole     varchar(256) default 'user'            not null comment 'User role: user/admin/ban',
    editTime     datetime     default CURRENT_TIMESTAMP not null comment 'Edit time',
    createTime   datetime     default CURRENT_TIMESTAMP not null comment 'Create time',
    updateTime   datetime     default CURRENT_TIMESTAMP not null on update CURRENT_TIMESTAMP comment 'Update time',
    isDelete     tinyint      default 0                 not null comment 'Is deleted',
    index idx_unionId (unionId)
) comment 'User' collate = utf8mb4_unicode_ci;

-- Question bank table
create table if not exists question_bank
(
    id          bigint auto_increment comment 'id' primary key,
    title       varchar(256)                       null comment 'Title',
    description text                               null comment 'Description',
    picture     varchar(2048)                      null comment 'Picture',
    userId      bigint                             not null comment 'Creator user id',
    editTime    datetime default CURRENT_TIMESTAMP not null comment 'Edit time',
    createTime  datetime default CURRENT_TIMESTAMP not null comment 'Create time',
    updateTime  datetime default CURRENT_TIMESTAMP not null on update CURRENT_TIMESTAMP comment 'Update time',
    isDelete    tinyint  default 0                 not null comment 'Is deleted',
    index idx_title (title)
) comment 'Question bank' collate = utf8mb4_unicode_ci;

-- Question table
create table if not exists question
(
    id         bigint auto_increment comment 'id' primary key,
    title      varchar(256)                       null comment 'Title',
    content    text                               null comment 'Content',
    tags       varchar(1024)                      null comment 'Tag list (json array)',
    answer     text                               null comment 'Recommended answer',
    userId     bigint                             not null comment 'Creator user id',
    editTime   datetime default CURRENT_TIMESTAMP not null comment 'Edit time',
    createTime datetime default CURRENT_TIMESTAMP not null comment 'Create time',
    updateTime datetime default CURRENT_TIMESTAMP not null on update CURRENT_TIMESTAMP comment 'Update time',
    isDelete   tinyint  default 0                 not null comment 'Is deleted',
    index idx_title (title),
    index idx_userId (userId)
) comment 'Question' collate = utf8mb4_unicode_ci;

-- Question bank question table (hard delete)
create table if not exists question_bank_question
(
    id             bigint auto_increment comment 'id' primary key,
    questionBankId bigint                             not null comment 'Question bank id',
    questionId     bigint                             not null comment 'Question id',
    userId         bigint                             not null comment 'Creator user id',
    createTime     datetime default CURRENT_TIMESTAMP not null comment 'Create time',
    updateTime     datetime default CURRENT_TIMESTAMP not null on update CURRENT_TIMESTAMP comment 'Update time',
    UNIQUE (questionBankId, questionId)
) comment 'Question bank question' collate = utf8mb4_unicode_ci;

-- Conversation table for multiple chat sessions per user
CREATE TABLE IF NOT EXISTS conversation
(
    id              BIGINT AUTO_INCREMENT COMMENT 'id' PRIMARY KEY,
    userId          BIGINT                             NOT NULL COMMENT 'User id',
    title           VARCHAR(256) DEFAULT 'New Conversation' COMMENT 'Conversation title',
    lastMessageTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Last message time',
    createTime      DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL COMMENT 'Create time',
    updateTime      DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
    isDelete        TINYINT  DEFAULT 0                 NOT NULL COMMENT 'Is deleted',
    INDEX idx_user_id (userId),
    INDEX idx_last_message_time (lastMessageTime)
) COMMENT 'Conversation' COLLATE = utf8mb4_unicode_ci;

-- Chat message table with conversation support
CREATE TABLE IF NOT EXISTS chat_message
(
    id             BIGINT AUTO_INCREMENT COMMENT 'id' PRIMARY KEY,
    conversationId BIGINT                             NOT NULL COMMENT 'Conversation id',
    userId         BIGINT                             NOT NULL COMMENT 'User id',
    message        TEXT                               NOT NULL COMMENT 'Message content',
    isUserMessage  TINYINT                            NOT NULL COMMENT 'Is user message (1=user, 0=AI)',
    createTime     DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL COMMENT 'Create time',
    updateTime     DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
    isDelete       TINYINT  DEFAULT 0                 NOT NULL COMMENT 'Is deleted',
    INDEX idx_conversation_id (conversationId),
    INDEX idx_user_id (userId),
    INDEX idx_create_time (createTime)
) COMMENT 'Chat message' COLLATE = utf8mb4_unicode_ci;
