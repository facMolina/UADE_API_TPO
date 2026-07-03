# Diagramas de la documentación técnica

Esta carpeta es la **fuente** de los diagramas que ilustran el [informe técnico](../../informe/informe-tecnico.md) (el informe embebe una copia de los PNG en `informe/assets/`). Cada diagrama está versionado en dos formatos:

- **`.mmd`** — fuente en sintaxis [Mermaid](https://mermaid.js.org/). Es el archivo editable.
- **`.png`** — render que se embebe en el informe. Se regenera a partir del `.mmd` correspondiente.

> Al regenerar un PNG, actualizar también su copia en `informe/assets/` para que el informe quede sincronizado.

| Archivo | Diagrama |
|---------|----------|
| `01-arquitectura-capas` | Capas del backend (cliente → routes → middleware → controllers → models → MySQL) |
| `02-der` | Diagrama Entidad-Relación en notación Chen |
| `03-modelo-relacional` | Modelo relacional con tipos SQL y claves PK/FK |
| `04-secuencia-cargar-resultado` | Flujo de la transacción de carga de resultado |

## Cómo regenerar los PNG

Requiere el paquete `@mermaid-js/mermaid-cli` (proporciona el binario `mmdc`).

```bash
npm install -g @mermaid-js/mermaid-cli

# Regenerar uno
mmdc -i 02-der.mmd -o 02-der.png -t default -b white --width 1400

# Regenerar todos (bash / Git Bash / WSL / macOS / Linux)
for f in *.mmd; do
  mmdc -i "$f" -o "${f%.mmd}.png" -t default -b white --width 1400
done
```

En **Windows PowerShell**:

```powershell
Get-ChildItem *.mmd | ForEach-Object {
  mmdc -i $_.Name -o ($_.BaseName + ".png") -t default -b white --width 1400
}
```

Después de regenerar, commitear ambos archivos (`.mmd` y `.png`) juntos.
