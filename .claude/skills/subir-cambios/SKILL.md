---
name: subir-cambios
description: Usar cuando Franco pide explícitamente commitear, pushear o "subir los cambios"; cubre el chequeo previo, el commit en Windows/PowerShell y qué revisar del deploy.
---

# Subir cambios (commit y push)

**Solo con pedido explícito.** Un push a `master` despliega solo en producción (Cloudflare Pages y
el Worker). Un "sí" a un push no cubre los cambios que se hagan después: volver a preguntar.

## 1. Antes de commitear

```powershell
pnpm lint
```

Si se tocó el panel, correr también sus tests (skill `verificar-sin-base` si no hay base).

Revisar qué entra:

```powershell
& "C:\Program Files\Git\cmd\git.exe" status --short
& "C:\Program Files\Git\cmd\git.exe" diff --stat
```

- No tienen que aparecer `.env.local`, `.dev.vars`, `playwright.local.config.ts`, specs de capturas
  ni carpetas temporales.
- Si un archivo figura con muchísimas líneas cambiadas y solo se tocó un texto, se rompieron los
  finales de línea (CRLF/LF): arreglarlo antes de seguir.

## 2. Commit

En esta máquina `git` puede no estar en el PATH de la sesión: usar la ruta completa. PowerShell 5.1
no tiene `&&`, y un mensaje con comillas dobles pasado con `-m` se rompe: **escribir el mensaje en
un archivo y usar `-F`**.

```powershell
$git = "C:\Program Files\Git\cmd\git.exe"
& $git add -A 2>$null
$mensaje = @'
Panel: se siente como una app y el turno se arma con atajos

- Calendario: deslizar para cambiar de mes, semana o día.
- Turno: resumen en una línea, duración con un toque y aviso si se superpone.
'@
$tmp = "$env:TEMP\mensaje-commit.txt"
[IO.File]::WriteAllText($tmp, $mensaje, (New-Object Text.UTF8Encoding $false))
& $git commit -q -F $tmp 2>$null
Remove-Item $tmp
& $git log --oneline -1   # confirmar que el commit existe
```

Formato del mensaje, en español:

- Primera línea: `Área: qué cambió` (`Sitio:`, `Panel:`, `SEO:`, `Portada:`, `Consultas:`, `Aire:`).
- Después, una lista corta de lo que cambia para el negocio, no de los archivos tocados.

Si el repo no tiene identidad configurada, usar la misma de los commits anteriores
(`git log -1 --format="%an <%ae>"`) con `git config --local`, nunca `--global`.

Los avisos "LF will be replaced by CRLF" son normales. PowerShell marca la salida de error de git
como fallo aunque haya funcionado: **confirmar siempre con `git log` y `git status`**, no con el
código de salida.

## 3. Push

```powershell
$env:GIT_TERMINAL_PROMPT = "0"
cmd /c "`"$git`" push origin master 2>&1"
& $git status -sb | Select-Object -First 1   # tiene que decir "## master...origin/master", sin "ahead"
```

Nunca `--force`, ni saltear hooks.

## 4. Después del push

Avisarle a Franco, en una línea cada cosa:

- El hash y el título del commit.
- Qué no pasó por un build de producción (si no había base, casi todo).
- Qué mirar cuando termine el deploy: la página que cambió, un formulario y el login del panel.

Si cambió contenido que sale de la base (zonas, blog, proyectos), recordar que el sitio se regenera
con el botón "Publicar" del panel, no con el push.

Si cambió `apps/api` o `wrangler.toml`, el Worker se redespliega aparte: confirmar que
`/api/health` responde.
