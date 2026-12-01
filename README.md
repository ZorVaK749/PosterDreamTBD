# PosterDream TBD

Aplicación de catálogo y pedidos para la Evaluación Final Transversal de Taller de Base de Datos (BDY1103).

**Integrantes:** Vicente Placencia, Gabriel Vargas y Diego Díaz.

## Estado del proyecto

- **Frontend:** React y Vite. Incluye catálogo, detalle, carrito, registro, inicio de sesión y panel de administración. El panel permite crear, consultar, editar y eliminar pósters. Las cuatro operaciones se guardan en MongoDB.
- **Backend:** Express con Mongoose. MongoDB guarda las fichas del catálogo, usuarios y los datos usados por los flujos actuales.
- **ET:** queda por integrar Oracle y los objetos PL/SQL para pedidos, stock, auditoría y reportes. La ficha de catálogo se mantiene en MongoDB y se vinculará al producto de Oracle por SKU.
- **Webpay:** el código conserva la integración de pruebas. La prueba local del catálogo no requiere iniciar un pago.

## Avance de la ET

- **Verificado.** Desde el panel de administración se puede crear un póster, consultar su ficha en el catálogo, editar el precio, recargar la ficha para comprobar que el cambio persiste y eliminar el documento. El backend exige permisos de administrador para las escrituras. La prueba se hizo con cuentas y datos de prueba en una base MongoDB separada.
- **Pendiente.** Conectar el backend a una instancia Oracle y ejecutar PL/SQL para registrar pedidos, controlar el stock y auditar cambios. El SKU se usará para vincular la ficha del póster en MongoDB con el inventario.
- **Para el informe y la defensa.** Registrar evidencias de cada operación en MongoDB, mostrando el mismo producto antes y después. Para Oracle, guardar evidencias del pedido, el cambio de stock y la auditoría en cuanto el flujo esté implementado y probado.

## Ejecutar en local

Se necesita Node.js 22.12 o posterior y una instancia de MongoDB local o un clúster de Atlas de pruebas.

En la carpeta `proyecto-backend`, copia `.env.example` a `.env`. Define `MONGO_URI` con la conexión de pruebas y `JWT_SECRET` con una clave nueva. Las demás variables apuntan a la interfaz local.

```powershell
cd proyecto-backend
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Pega la salida del último comando en `JWT_SECRET` dentro de `.env`. Luego inicia la API:

```powershell
npm ci
npm run dev
```

En otra terminal, desde la raíz del proyecto:

```powershell
cd proyecto-frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Abre [la aplicación local](http://127.0.0.1:5173). La API escucha en `http://127.0.0.1:5000`. Si cambias ese puerto, configura `VITE_API_URL` en `proyecto-frontend/.env`. Si cambias el origen de Vite, ajusta `FRONTEND_URL` en el backend.

En una base vacía, la primera cuenta registrada desde la aplicación queda como administradora. Después de iniciar sesión, abre `/admin/productos` para probar el catálogo. Usa una base exclusiva de desarrollo para esta configuración.

## Demostrar el CRUD de MongoDB

Desde `/admin/productos`, crea un póster de prueba. Abre su ficha en el catálogo para leerlo, vuelve al panel y cambia el precio con **Editar**. Recarga la ficha para verificar que el cambio se guardó. Elimina el póster desde el panel y comprueba que ya no aparece en el catálogo.

## Módulos

| Carpeta | Contenido |
| --- | --- |
| `proyecto-frontend/` | Pantallas React, navegación y configuración del cliente HTTP. |
| `proyecto-backend/` | API Express, modelos de MongoDB y administración. |

Los archivos `.env` locales quedan fuera de Git. Ambos módulos incluyen un `.env.example` con las variables necesarias.
