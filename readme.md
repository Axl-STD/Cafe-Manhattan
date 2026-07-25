# Frontend — Guía rápida

## Correr el proyecto
```bash
npm install
npm run dev
```
Abre `http://localhost:5173`. El proxy de Vite ya redirige `/api/*` al backend (`:3001`), así que en el código solo usa rutas relativas: `/api/productos`, no `http://localhost:3001/...`.

Backend debe estar corriendo (`cd backend && npm run dev`).

## Estructura ya creada (NO tocar lógica de routing/auth sin avisar)
```
src/
├── api/axios.ts          # cliente axios, ya agrega el token JWT automáticamente
├── context/AuthContext.tsx  # useAuth() -> { usuario, token, login, logout }
├── routes/ProtectedRoute.tsx # <ClienteRoute/> y <AdminRoute/> ya filtran por rol
├── layouts/ClientLayout.tsx / AdminLayout.tsx  # header/main/footer, agregar estilos aquí
├── pages/client/*.tsx     # páginas del cliente (placeholders, a implementar)
└── pages/admin/*.tsx      # páginas del admin (placeholders, a implementar)
```
Cada página placeholder tiene un `// TODO`. Ahí va la UI + el `fetch`/`axios` a la API.

## Cómo llamar a la API
```ts
import api from '../../api/axios';

const { data } = await api.get('/productos');
await api.post('/pedidos', { items: [{ producto_id: 1, cantidad: 2 }], metodo_pago: 'efectivo' });
```

## Login / registro (guardar sesión)
```ts
import { useAuth } from '../../context/AuthContext';
const { login } = useAuth();

const { data } = await api.post('/auth/login', { email, password });
login(data.token, data.usuario); // guarda token+usuario, ya persiste en localStorage
```
`usuario.rol` es `"cliente"` o `"admin"` — úsalo para redirigir tras login.

## Endpoints disponibles

### Público (sin token)
| Método | Ruta | Body |
|---|---|---|
| POST | `/api/auth/register` | `{nombre,email,password,telefono,direccion}` |
| POST | `/api/auth/login` | `{email,password}` |
| GET | `/api/productos` | — (`?categoria_id=` opcional) |
| GET | `/api/productos/:id` | — |
| GET | `/api/categorias` | — |
| GET | `/api/recompensas` | — |
| GET | `/api/promociones` | — |

### Cliente (requiere token, header ya lo pone axios)
| Método | Ruta | Body |
|---|---|---|
| GET | `/api/cliente/perfil` | — |
| POST | `/api/cliente/direcciones` | `{direccion, es_principal}` |
| GET | `/api/cliente/puntos` | — |
| POST | `/api/pedidos` | `{items:[{producto_id,cantidad}], direccion_id, metodo_pago, puntos_a_canjear?, tarjeta?}` |
| GET | `/api/pedidos` | — (mis pedidos) |
| POST | `/api/pagos/simular` | `{tarjeta:{numero,cvv,vencimiento}}` |

### Admin (requiere token con rol admin)
| Método | Ruta |
|---|---|
| GET | `/api/admin/dashboard` |
| GET/POST | `/api/admin/productos` |
| PUT/DELETE | `/api/admin/productos/:id` |
| GET/POST | `/api/admin/categorias` |
| PUT | `/api/admin/categorias/:id` |
| GET | `/api/admin/pedidos` |
| GET | `/api/admin/pedidos/:id` |
| PUT | `/api/admin/pedidos/:id/estado` — `{estado}` |
| POST/PUT/DELETE | `/api/admin/recompensas` |
| POST/PUT | `/api/admin/promociones` |
| GET | `/api/admin/usuarios` |
| GET | `/api/admin/usuarios/:id` |
| PUT | `/api/admin/usuarios/:id/estado` — `{activo:boolean}` |
| GET | `/api/admin/bitacora` |

## Errores
Todos devuelven `{ error: "mensaje" }` con el status HTTP correspondiente (400/401/403/404/409/500).

## Cuenta admin de prueba
`admin@cafe.com` / `Admin1234!` → login en `/admin/login`, redirige a `/admin/dashboard`.
