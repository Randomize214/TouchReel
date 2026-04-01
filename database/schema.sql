/*
Navicat MySQL Data Transfer

Source Server         : localhost_3306
Source Server Version : 80019
Source Host           : localhost:3306
Source Database       : touchreel

Target Server Type    : MYSQL
Target Server Version : 80019
File Encoding         : 65001

Date: 2026-02-26 20:03:05
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;

-- ----------------------------
-- Create Database
-- ----------------------------
CREATE DATABASE IF NOT EXISTS `touchreel`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `touchreel`;

-- ----------------------------
-- Table: users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id`            int unsigned     NOT NULL AUTO_INCREMENT,
  `username`      varchar(50)      NOT NULL,
  `email`         varchar(255)     NOT NULL,
  `password_hash` varchar(255)     NOT NULL,
  `avatar_url`    varchar(500)     DEFAULT NULL,
  `bio`           text             DEFAULT NULL,
  `role`          enum('user','admin') NOT NULL DEFAULT 'user',
  `status`        enum('active','disabled') NOT NULL DEFAULT 'active',
  `created_at`    datetime         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    datetime         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email`    (`email`),
  KEY `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table: videos
-- ----------------------------
DROP TABLE IF EXISTS `videos`;
CREATE TABLE `videos` (
  `id`            int unsigned     NOT NULL AUTO_INCREMENT,
  `user_id`       int unsigned     NOT NULL,
  `title`         varchar(255)     NOT NULL,
  `description`   text             DEFAULT NULL,
  `tags`          varchar(500)     DEFAULT NULL,
  `video_url`     varchar(500)     NOT NULL,
  `thumbnail_url` varchar(500)     DEFAULT NULL,
  `duration`      int unsigned     DEFAULT 0,
  `view_count`    int unsigned     NOT NULL DEFAULT 0,
  `like_count`    int unsigned     NOT NULL DEFAULT 0,
  `status`        enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `created_at`    datetime         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    datetime         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_videos_user_id`  (`user_id`),
  KEY `idx_videos_status`   (`status`),
  KEY `idx_videos_created`  (`created_at`),
  FULLTEXT KEY `ft_videos_search` (`title`,`description`,`tags`),
  CONSTRAINT `fk_videos_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table: likes
-- ----------------------------
DROP TABLE IF EXISTS `likes`;
CREATE TABLE `likes` (
  `id`         int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`    int unsigned NOT NULL,
  `video_id`   int unsigned NOT NULL,
  `created_at` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_likes_user_video` (`user_id`,`video_id`),
  KEY `idx_likes_video_id` (`video_id`),
  CONSTRAINT `fk_likes_user`  FOREIGN KEY (`user_id`)  REFERENCES `users`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_likes_video` FOREIGN KEY (`video_id`) REFERENCES `videos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table: favorites
-- ----------------------------
DROP TABLE IF EXISTS `favorites`;
CREATE TABLE `favorites` (
  `id`         int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`    int unsigned NOT NULL,
  `video_id`   int unsigned NOT NULL,
  `created_at` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_favorites_user_video` (`user_id`,`video_id`),
  KEY `idx_favorites_user_id`  (`user_id`),
  KEY `idx_favorites_video_id` (`video_id`),
  CONSTRAINT `fk_favorites_user`  FOREIGN KEY (`user_id`)  REFERENCES `users`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_favorites_video` FOREIGN KEY (`video_id`) REFERENCES `videos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table: comments
-- ----------------------------
DROP TABLE IF EXISTS `comments`;
CREATE TABLE `comments` (
  `id`         int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`    int unsigned NOT NULL,
  `video_id`   int unsigned NOT NULL,
  `content`    text         NOT NULL,
  `created_at` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comments_video_id` (`video_id`),
  KEY `idx_comments_user_id`  (`user_id`),
  CONSTRAINT `fk_comments_user`  FOREIGN KEY (`user_id`)  REFERENCES `users`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comments_video` FOREIGN KEY (`video_id`) REFERENCES `videos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table: follows
-- ----------------------------
DROP TABLE IF EXISTS `follows`;
CREATE TABLE `follows` (
  `id`           int unsigned NOT NULL AUTO_INCREMENT,
  `follower_id`  int unsigned NOT NULL,
  `following_id` int unsigned NOT NULL,
  `created_at`   datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_follows_pair`    (`follower_id`,`following_id`),
  KEY `idx_follows_follower`      (`follower_id`),
  KEY `idx_follows_following`     (`following_id`),
  CONSTRAINT `fk_follows_follower`  FOREIGN KEY (`follower_id`)  REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_follows_following` FOREIGN KEY (`following_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_no_self_follow`   CHECK (`follower_id` <> `following_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Table: refresh_tokens
-- ----------------------------
DROP TABLE IF EXISTS `refresh_tokens`;
CREATE TABLE `refresh_tokens` (
  `id`         int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`    int unsigned NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `expires_at` datetime     NOT NULL,
  `created_at` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_token_hash`  (`token_hash`),
  KEY `idx_rt_user_id`        (`user_id`),
  CONSTRAINT `fk_rt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Triggers: maintain like_count
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_likes_insert`;
CREATE TRIGGER `trg_likes_insert`
AFTER INSERT ON `likes`
FOR EACH ROW
  UPDATE `videos` SET `like_count` = `like_count` + 1 WHERE `id` = NEW.`video_id`;

DROP TRIGGER IF EXISTS `trg_likes_delete`;
CREATE TRIGGER `trg_likes_delete`
AFTER DELETE ON `likes`
FOR EACH ROW
  UPDATE `videos` SET `like_count` = GREATEST(0, `like_count` - 1) WHERE `id` = OLD.`video_id`;

-- ----------------------------
-- Default admin user
-- password: Admin@123
-- (regenerate hash in production)
-- ----------------------------
INSERT IGNORE INTO `users` (`username`, `email`, `password_hash`, `role`) VALUES
('admin', 'admin@touchreel.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

SET FOREIGN_KEY_CHECKS=1;
