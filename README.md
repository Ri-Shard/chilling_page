# Chilling

Tienda de [@chilling_vup](https://www.instagram.com/chilling_vup/): catálogo, carrito y pedido por WhatsApp, con un panel para que la admin suba prendas con fotos.

React + Vite. Datos, fotos e inicio de sesión en Supabase.

## Desarrollo

```bash
npm install
npm run dev
```

Sin archivo `.env.local`, `npm run dev` arranca en **modo demo**: los datos quedan en el navegador y el panel (`/admin`) acepta cualquier correo y contraseña. La versión publicada nunca usa el modo demo.

```bash
npm test
npm run build
```

## Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pega y ejecuta todo [`supabase/schema.sql`](supabase/schema.sql).
3. En **Authentication**, desactiva el registro de usuarios nuevos (*Allow new users to sign up*).
4. En **Authentication > Users**, crea el usuario de la admin (correo y contraseña nueva) y márcalo como confirmado.
5. Dale permiso de administrar, en **SQL Editor** (cambia el correo):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'correo-de-la-admin@ejemplo.com';
   ```

6. Copia `.env.example` a `.env.local` y completa la URL y la clave pública (`anon` o `publishable`).

> La clave `service_role` / `secret` nunca va en este proyecto.

## Publicar

En Vercel o Netlify: importa el repo, define `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, comando `npm run build`, carpeta `dist`. Las reglas para que `/admin` y `/producto/...` abran directo ya están en `vercel.json` y `public/_redirects`.

## Uso diario (admin)

Entra a `tu-dominio/admin` desde el celular o el computador:

- **Nueva prenda:** hasta 6 fotos (la primera es la portada), precio, categoría, tallas y colores. Las fotos se reducen solas antes de subir.
- **Disponible:** desmárcalo cuando se agote. Se muestra como "Agotado" y no se puede pedir.
- **Destacar:** la prenda destacada con foto aparece en la portada.
- **WhatsApp de pedidos:** al final del panel.

## Cómo llega el pedido

La clienta arma el carrito, escribe nombre y ciudad, y toca **Enviar pedido por WhatsApp**. Se abre el chat con el mensaje listo (prendas, tallas, colores, enlaces y subtotal) y ella toca enviar. El pedido no se guarda en la base de datos; el envío y el pago se acuerdan por chat. Confirma siempre los precios contra el catálogo, porque la clienta puede editar el mensaje antes de enviarlo.

## Notas

- El plan gratuito de Supabase pausa los proyectos tras un periodo sin actividad (alrededor de una semana). Se reactivan desde su panel.
- La contraseña de la versión anterior sigue visible en el historial público de Git. Ya no se usa; no la reutilices.
