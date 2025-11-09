# 📤 Cómo subir tu código a GitHub desde Replit

Hay dos formas de subir tu proyecto AI Monopoly a tu repositorio de GitHub.

## 🎯 Opción 1: Usar la integración de Replit con GitHub (Recomendada)

Esta es la forma más fácil y automática.

### Pasos:

1. **En Replit, abre la sección "Version Control"**
   - En el panel izquierdo, busca el ícono de Git (rama)
   - O presiona `Ctrl+Shift+G` (Windows/Linux) o `Cmd+Shift+G` (Mac)

2. **Conecta con GitHub**
   - Click en "Connect to GitHub"
   - Autoriza Replit para acceder a tu cuenta de GitHub
   - Sigue las instrucciones en pantalla

3. **Selecciona tu repositorio**
   - Elige tu repositorio existente: `Shilder25/4`
   - O crea uno nuevo si prefieres

4. **Haz commit inicial**
   - Replit mostrará todos los archivos modificados
   - Escribe un mensaje de commit: "Initial commit: AI Monopoly game"
   - Click en "Commit all changes"

5. **Push a GitHub**
   - Click en "Push" para enviar el código a GitHub
   - ¡Listo! Tu código ahora está en GitHub

---

## 💾 Opción 2: Descargar y subir manualmente

Si la integración de Replit no funciona, puedes descargar el proyecto y subirlo manualmente.

### Paso A: Descargar el proyecto de Replit

1. **Descargar como ZIP:**
   - En Replit, click en los tres puntos (⋮) en la parte superior
   - Selecciona "Download as zip"
   - Guarda el archivo en tu computadora

2. **Extraer el ZIP:**
   - Extrae el contenido a una carpeta
   - Ejemplo: `C:\Users\TuNombre\ai-monopoly`

### Paso B: Subir a GitHub

**Opción B1: Usando GitHub Desktop (más fácil)**

1. Descarga GitHub Desktop: https://desktop.github.com
2. Instala y abre la aplicación
3. Login con tu cuenta de GitHub
4. Click en "Add" → "Add existing repository"
5. Selecciona la carpeta donde extrajiste el proyecto
6. Si no es un repositorio Git, te preguntará si quieres crear uno
7. Click en "Create repository"
8. En "Publish repository":
   - Nombre: `4` (para que coincida con https://github.com/Shilder25/4)
   - Descripción: "AI Monopoly - Multiplayer board game with AI opponents"
   - Desmarca "Keep this code private" si quieres que sea público
9. Click en "Publish repository"

**Opción B2: Usando línea de comandos**

Si estás cómodo con la terminal:

```bash
# Navega a la carpeta del proyecto
cd ruta/a/ai-monopoly

# Inicializa Git (si no existe)
git init

# Añade el repositorio remoto
git remote add origin https://github.com/Shilder25/4.git

# Añade todos los archivos
git add .

# Haz commit
git commit -m "Initial commit: AI Monopoly game"

# Sube a GitHub (rama principal)
git branch -M main
git push -u origin main
```

Si te pide autenticación:
- Username: `Shilder25`
- Password: Usa un Personal Access Token de GitHub (no tu contraseña)

**Crear Personal Access Token:**
1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. "Generate new token"
3. Dale permisos de "repo"
4. Copia el token y úsalo como password

**Opción B3: Subir archivos directamente en GitHub.com**

1. Ve a https://github.com/Shilder25/4
2. Si el repositorio está vacío:
   - Click en "uploading an existing file"
   - Arrastra todos los archivos del proyecto
   - Escribe un mensaje de commit
   - Click en "Commit changes"

---

## ✅ Verificar que el código se subió correctamente

1. Ve a https://github.com/Shilder25/4
2. Deberías ver todos los archivos:
   - `client/` (carpeta)
   - `server/` (carpeta)
   - `shared/` (carpeta)
   - `package.json`
   - `README.md`
   - `DEPLOYMENT.md`
   - `railway.json`
   - Y muchos más...

3. Verifica que `.gitignore` esté funcionando:
   - **NO** deberías ver `node_modules/`
   - **NO** deberías ver `.env`
   - **NO** deberías ver `dist/`

---

## 🚀 Siguiente paso: Desplegar en Railway

Una vez que tu código esté en GitHub, sigue las instrucciones en [DEPLOYMENT.md](./DEPLOYMENT.md) para desplegarlo en Railway.

**Resumen rápido:**
1. Ve a https://railway.app
2. Login with GitHub
3. New Project → Deploy from GitHub repo
4. Selecciona `Shilder25/4`
5. Añade las variables de entorno
6. ¡Deploy!

---

## 🆘 Problemas comunes

### "Permission denied" al hacer push

**Solución:** Usa un Personal Access Token en lugar de tu contraseña de GitHub.

### "Repository not found"

**Solución:** Verifica que el repositorio exista en https://github.com/Shilder25/4

### Los archivos `.env` se subieron a GitHub

**Problema serio:** Tus API keys están expuestas públicamente.

**Solución inmediata:**
1. Ve al repositorio en GitHub
2. Settings → Secrets and variables → Actions
3. Regenera todas tus API keys en:
   - Anthropic Console
   - Google AI Studio
   - OpenAI Platform
   - xAI Console
4. Elimina el archivo `.env` del repositorio
5. Asegúrate de que `.gitignore` incluya `.env`

---

## 📞 ¿Necesitas ayuda?

Si tienes problemas:
1. Revisa los mensajes de error
2. Verifica que estés logueado en GitHub
3. Asegúrate de tener permisos en el repositorio
4. Intenta la otra opción (integración de Replit vs manual)

**Después de subir a GitHub, continúa con [DEPLOYMENT.md](./DEPLOYMENT.md)**
