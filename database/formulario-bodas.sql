-- Formulario "Haz la tuya" + pago con Mercado Pago (bodas)
-- La página lo hace sola la primera vez que alguien llena el formulario.
-- Si tu usuario de MySQL no tiene permiso de ALTER, corre este archivo a mano una sola vez:
--   mysql -u root -p invitacionesdigitalesbodas < database/formulario-bodas.sql

ALTER TABLE invitaciones
  ADD COLUMN `datos`      JSON NULL COMMENT 'Respuestas del formulario (bodas)',
  ADD COLUMN `correo`     VARCHAR(160) NULL,
  ADD COLUMN `pagada`     TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN `paquete`    VARCHAR(20) NULL,
  ADD COLUMN `mp_pago_id` VARCHAR(40) NULL,
  ADD COLUMN `mp_estado`  VARCHAR(30) NULL,
  ADD COLUMN `pagada_at`  TIMESTAMP NULL;

ALTER TABLE plantillas ADD COLUMN `formulario` TINYINT(1) NOT NULL DEFAULT 0;

INSERT INTO plantillas (clave, nombre, tipo, archivo, editable, formulario)
VALUES ('mariana-y-diego', 'Boda · Rosa romántica minimalista', 'boda', 'mariana-y-diego.html', 0, 1)
ON DUPLICATE KEY UPDATE formulario = 1;
