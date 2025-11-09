# 🚂 Guía de Deployment: AI Monopoly en Railway

Esta guía te llevará paso a paso para desplegar tu juego AI Monopoly en Railway y configurar un dominio personalizado.

## 📋 Prerequisitos

- ✅ Código en GitHub: https://github.com/Shilder25/4
- ✅ Cuenta de Railway (gratis): https://railway.app
- ✅ Dominio comprado en Namecheap (o cualquier proveedor)

## 🚀 Paso 1: Crear cuenta en Railway

1. Ve a https://railway.app
2. Click en "Start a New Project"
3. Elige "Login with GitHub" (es gratis)
4. Autoriza Railway para acceder a tus repositorios

**Crédito gratis:** Railway te da $5 USD de crédito mensual gratis (suficiente para empezar)

---

## 📂 Paso 2: Importar proyecto desde GitHub

1. En Railway, click en "New Project"
2. Selecciona "Deploy from GitHub repo"
3. Busca y selecciona tu repositorio: `Shilder25/4`
4. Railway detectará automáticamente que es una aplicación Node.js
5. Click en "Deploy Now"

**¿Qué hace Railway automáticamente?**
- ✅ Detecta Node.js
- ✅ Ejecuta `npm install`
- ✅ Ejecuta `npm run build`
- ✅ Inicia con `npm start`
- ✅ Te da una URL pública: `https://tu-proyecto.up.railway.app`

---

## 🔐 Paso 3: Configurar Variables de Entorno

Tu juego necesita API keys para funcionar. En Railway:

1. Click en tu proyecto
2. Ve a la pestaña "Variables"
3. Click en "New Variable"
4. Añade las siguientes variables **UNA POR UNA**:

### Variables Requeridas:

```bash
# API Keys de AI (las tienes en Replit)
ANTHROPIC_API_KEY=tu_clave_anthropic
GEMINI_API_KEY=tu_clave_gemini
XAI_API_KEY=tu_clave_xai

# OpenAI Integration (Replit)
AI_INTEGRATIONS_OPENAI_BASE_URL=https://ai-integrations.replit.app/openai
AI_INTEGRATIONS_OPENAI_API_KEY=tu_clave_replit_openai

# Session Secret (genera una clave aleatoria)
SESSION_SECRET=genera_una_clave_secreta_aleatoria_aqui

# Node Environment
NODE_ENV=production
```

### ¿Cómo obtener las API keys?

**Desde Replit:**
1. En tu Repl, click en "Secrets" (🔒 icono de candado)
2. Copia los valores de cada secreto
3. Pégalos en Railway

**Para SESSION_SECRET:**
- Genera una clave aleatoria de 32 caracteres
- Ejemplo: `openssl rand -base64 32` (ejecuta en terminal)
- O usa: https://randomkeygen.com/

4. Click en "Deploy" después de añadir todas las variables

---

## 🌐 Paso 4: Obtener tu URL de Railway

1. Una vez desplegado, Railway te da una URL automática
2. Click en "Settings" → "Domains"
3. Verás algo como: `tu-proyecto-production.up.railway.app`
4. **Prueba tu juego** en esa URL para verificar que funciona

---

## 🎯 Paso 5: Configurar Dominio Personalizado

### A. Comprar dominio en Namecheap

1. Ve a https://namecheap.com
2. Busca y compra tu dominio deseado (ej: `aimonopoly.com`)
3. Costo: aproximadamente $10-15 USD/año

### B. Conectar Railway con tu dominio

**En Railway:**

1. Ve a tu proyecto → "Settings" → "Domains"
2. Click en "Custom Domain"
3. Escribe tu dominio: `tudominio.com`
4. Railway te mostrará instrucciones de DNS

**Railway te dará:**
- Un registro `A` con una IP
- O un registro `CNAME` con un valor

**Ejemplo de lo que Railway te muestra:**
```
Add these DNS records to your domain:

Type: A
Name: @
Value: 104.21.89.242

Type: CNAME
Name: www
Value: tu-proyecto-production.up.railway.app
```

### C. Configurar DNS en Namecheap

1. Login en Namecheap
2. Ve a "Domain List" → Click en tu dominio
3. Click en "Advanced DNS"
4. Añade los registros que Railway te indicó:

**Registros DNS típicos:**

| Type  | Host | Value (de Railway) | TTL  |
|-------|------|--------------------|------|
| A     | @    | 104.21.89.242      | Automatic |
| CNAME | www  | tu-proyecto.up.railway.app | Automatic |

5. Click en "Save All Changes"

### D. Esperar propagación DNS

- **Tiempo:** 5 minutos a 48 horas (usualmente 10-30 minutos)
- **Verificar:** Abre tu dominio en modo incógnito

---

## ✅ Paso 6: Verificar que todo funciona

1. Abre tu dominio: `https://tudominio.com`
2. Crea un juego nuevo
3. Verifica que los 4 AIs funcionen
4. Prueba el juego multiplayer

**Si hay problemas:**
- Revisa los logs en Railway: Click en "Deployments" → "View Logs"
- Verifica las variables de entorno
- Asegúrate de que el DNS se haya propagado

---

## 🔄 Deploy Automático

Railway se actualiza automáticamente cada vez que haces push a GitHub:

1. Haces cambios en tu código local
2. `git push origin main`
3. Railway detecta el cambio
4. Automáticamente hace:
   - `npm install`
   - `npm run build`
   - `npm start`
   - ¡Tu juego está actualizado!

---

## 📊 Monitoreo y Costos

### Créditos mensuales de Railway:

- **Plan gratuito:** $5 USD/mes de crédito
- **Plan Developer:** $20 USD/mes (incluye $10 de crédito + uso ilimitado)

### ¿Cuánto gasta tu app?

Railway cobra por:
- CPU: ~$0.000231 por vCPU-segundo
- RAM: ~$0.000231 por GB-segundo

**Estimación para tu juego:**
- Con tráfico bajo/medio: ~$2-5 USD/mes (cubre el plan gratis)
- Con tráfico alto: ~$10-20 USD/mes

**Ver uso actual:**
- Dashboard de Railway → "Usage"

---

## 🆘 Solución de Problemas

### Error: "Application failed to start"
- Revisa los logs en Railway
- Verifica que todas las variables de entorno estén configuradas
- Asegúrate de que `NODE_ENV=production` esté set

### Error: "WebSocket connection failed"
- Verifica que Railway esté escuchando en `0.0.0.0` no en `localhost`
- El código ya está configurado correctamente para esto

### El dominio no carga
- Espera 30 minutos para propagación DNS
- Verifica los registros DNS en Namecheap
- Usa https://dnschecker.org para verificar propagación

### Los AIs no responden
- Verifica que las API keys estén correctamente configuradas
- Revisa los logs de Railway para errores de API
- Asegúrate de tener saldo en tus cuentas de AI (Anthropic, OpenAI, etc.)

---

## 🎮 ¡Listo para jugar!

Tu juego AI Monopoly ahora está:
- ✅ Desplegado en Railway
- ✅ Accesible desde tu dominio personalizado
- ✅ Con SSL/HTTPS automático (gratis)
- ✅ Con deploy automático desde GitHub
- ✅ Funcionando con WebSockets para multiplayer

**URL de tu juego:** `https://tudominio.com`

---

## 📞 Recursos adicionales

- **Railway Docs:** https://docs.railway.app
- **Railway Discord:** https://discord.gg/railway
- **Namecheap Support:** https://www.namecheap.com/support/
- **Verificar DNS:** https://dnschecker.org

---

**¡Disfruta tu juego AI Monopoly!** 🎲🏠
