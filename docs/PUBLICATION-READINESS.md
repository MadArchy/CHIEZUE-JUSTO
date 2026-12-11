# Preparación para publicación — CHIEZUE

```text
SEO_IMPLEMENTATION_STATUS: PASS
SEO_VALIDATION_STATUS: PASS
TECHNICAL_QA_STATUS: PASS
SECURITY_VALIDATION_STATUS: PASS
PUBLIC_PACKAGE_STATUS: PASS
PUBLICATION_GUARD: HARDENED
PUBLICATION_READINESS_STATUS: BLOCKED
PRODUCTION_STATUS: NO_PUBLICABLE
```

El PASS técnico de CHZ-07 **no** autoriza publicar.

## Inventario de bloqueos

| Bloqueo | Clase | Responsable | Evidencia |
|---|---|---|---|
| Dominio oficial ausente (`siteUrl: null`) | Bloqueante publicación | Humano | `data/site-config.json` |
| Autorización humana de publicación | Bloqueante publicación | Humano | `publicationApproved: false` |
| Aprobación visual | Bloqueante publicación / humano | Humano | `VISUAL-REVIEW-CHECKLIST.md` |
| CHZ-07 flags de cierre en config | No bloqueante QA técnico; bloquea READY | Humano post-auditoría | `chz07Complete` / `qaComplete` false a propósito |
| WhatsApp no confirmado | Bloqueante publicación / activo comercial | Humano | `commerce-config.json` |
| Fotografías oficiales | Bloqueante publicación / activo | Humano | `imageStatus: placeholder` |
| Logo oficial SVG | Bloqueante publicación / activo | Humano | falta `logo-chiezue.svg` |
| Referencias originales | Bloqueante publicación / verificación | Humano | `referencias/` ausente |
| Políticas legales | Bloqueante publicación / jurídico | Humano + jurídico | falta `legal/` |
| Placeholders en 27 HTML | Bloqueante publicación | Humano | `data-placeholder` |
| Indexación | Correctamente deshabilitada | — | noindex + robots Disallow |
| Hosting / HTTPS / HSTS | Requiere CHZ-08 | Humano | no ejecutado |
| QA dispositivos físicos | No bloqueante laboratorio | Humano | `PHYSICAL-DEVICE-QA.md` |

Un `READY` sintético se obtuvo **solo** en directorio temporal aislado (`validate-publication-readiness.negative.mjs`). Esa configuración no se copió al workspace comercial.

## Control local vs alojamiento

`tests/check-publication-readiness.mjs` y el empaquetador no sustituyen `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` ni ACLs del hosting. Un cambio material del candidato invalida huellas de aprobación (`STALE_APPROVAL_FINGERPRINT`).

## Paquete público

Especificación: [`PUBLIC-PACKAGE-SPEC.md`](PUBLIC-PACKAGE-SPEC.md). Modo publicación rechazado sobre el proyecto real.
