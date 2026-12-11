# Evidencia CHZ-03 invalidada para el Motion Engine

Estos archivos en `evidence/chz-03/` **no demuestran** que el Motion Engine funcionara.

Causa: `F03-01` (`ReferenceError: destroy is not defined` en `js/motion/parallax.js:92`) abortaba `initMotionEngine()`. El `catch` vacío de `js/main.js` dejaba el controlador CHZ-02 operativo y la suite reportaba `PASS`.

SHA auditado: `c5dcab0b3b30e6d8014f5e2571d325eee882a300`

La evidencia de remediación está en `evidence/chz-03-r1/`.
