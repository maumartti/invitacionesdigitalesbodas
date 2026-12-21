-- =====================================================================
--  invitacionesdigitalesbodas.mx · Base de datos
--  Guarda las invitaciones que crean los clientes desde el editor.
--  MySQL 8 / MariaDB 10.5+   ·   utf8mb4
--
--  Uso:  mysql -u root -p < invitacionesdigitalesbodas.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `invitacionesdigitalesbodas`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `invitacionesdigitalesbodas`;

-- ---------------------------------------------------------------------
--  Diseños que el cliente puede elegir y editar
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `plantillas` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `clave`       VARCHAR(80)  NOT NULL COMMENT 'Nombre del archivo sin .html, ej. bautizo-lucas',
  `nombre`      VARCHAR(120) NOT NULL,
  `tipo`        ENUM('boda','bautizo','xv','cumpleanos','otro') NOT NULL DEFAULT 'otro',
  `archivo`     VARCHAR(160) NOT NULL COMMENT 'Ruta dentro de /invitaciones',
  `editable`    TINYINT(1)   NOT NULL DEFAULT 0,
  `activa`      TINYINT(1)   NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `plantillas_clave_unique` (`clave`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `plantillas` (`clave`, `nombre`, `tipo`, `archivo`, `editable`) VALUES
  ('bautizo-leonardo', 'Bautizo · Cajita azul (Leonardo)', 'bautizo', 'bautizo-leonardo.html', 1),
  ('bautizo-lucas',    'Bautizo · Bastidor verde (Lucas)', 'bautizo', 'bautizo-lucas.html',    1),
  ('bautizo-mateo',    'Bautizo · Gotita aqua (Mateo)',    'bautizo', 'bautizo-mateo.html',    1),
  ('bautizo-tadeo',    'Bautizo · Osito de peluche (Tadeo)', 'bautizo', 'bautizo-tadeo.html',    1)
ON DUPLICATE KEY UPDATE `nombre` = VALUES(`nombre`), `archivo` = VALUES(`archivo`), `editable` = VALUES(`editable`);

-- ---------------------------------------------------------------------
--  Cada invitación que guarda un cliente (tiene su propia URL: /i/{slug})
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `invitaciones` (
  `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `plantilla_id`     INT UNSIGNED    NOT NULL,
  `slug`             VARCHAR(100)    NOT NULL COMMENT 'Parte final de la URL propia del cliente',
  `token_edicion`    CHAR(64)        NOT NULL COMMENT 'SHA-256 de la clave secreta para volver a editar',
  `nombre_festejado` VARCHAR(120)    NULL,
  `titulo`           VARCHAR(180)    NULL,
  `fecha_evento`     DATETIME        NULL,
  `whatsapp`         VARCHAR(20)     NULL,
  `pases_default`    SMALLINT UNSIGNED NULL,
  `cancion`          VARCHAR(40)     NULL,
  `ajustes`          JSON            NULL COMMENT 'Configuración completa del editor (fecha, zona, whatsapp, pases, canción…)',
  `contenido_html`   LONGTEXT        NOT NULL COMMENT 'Textos, secciones y orden que dejó el cliente',
  `estado`           ENUM('publicada','pausada') NOT NULL DEFAULT 'publicada',
  `visitas`          INT UNSIGNED    NOT NULL DEFAULT 0,
  `ip_creacion`      VARCHAR(45)     NULL,
  `created_at`       TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invitaciones_slug_unique` (`slug`),
  KEY `invitaciones_plantilla_id_index` (`plantilla_id`),
  CONSTRAINT `invitaciones_plantilla_id_foreign` FOREIGN KEY (`plantilla_id`) REFERENCES `plantillas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
--  Fotos que el cliente sube a su galería (se sirven en /api/foto.php?id=)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `invitacion_fotos` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invitacion_id`  BIGINT UNSIGNED NOT NULL,
  `sha1`           CHAR(40)        NOT NULL,
  `mime`           VARCHAR(40)     NOT NULL,
  `bytes`          INT UNSIGNED    NOT NULL,
  `datos`          LONGBLOB        NOT NULL,
  `created_at`     TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invitacion_fotos_unica` (`invitacion_id`, `sha1`),
  CONSTRAINT `invitacion_fotos_invitacion_id_foreign` FOREIGN KEY (`invitacion_id`) REFERENCES `invitaciones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
