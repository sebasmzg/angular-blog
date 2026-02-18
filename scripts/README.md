# Seed Data Script

Script para poblar la base de datos con datos de prueba para testing de paginación y funcionalidades.

## ¿Qué hace?

1. **Crea 25 usuarios**:
   - Emails: `user1@blog.com` hasta `user25@blog.com`
   - Passwords: `User1pass123` hasta `User25pass123`

2. **Crea likes**:
   - Los primeros 15 usuarios dan like a 2 posts específicos
   - Post #1: ~15 likes
   - Post #2: ~15 likes
   - Objetivo: Probar paginación de likes (20 por página)

3. **Crea comentarios**:
   - Todos los 25 usuarios comentan en el Post #1
   - Post #1: ~25 comentarios
   - Objetivo: Probar paginación de comentarios (5 por página = 5 páginas)

## Prerequisitos

- Backend API corriendo en `http://localhost:8000`
- Al menos 2 posts existentes en la base de datos
- Docker containers corriendo

## Uso

```bash
# Desde la raíz del proyecto blog-frontend/blog
npm run seed
```

## Configuración

Puedes modificar las constantes en `seed-data.ts`:

```typescript
const API_BASE_URL = 'http://localhost:8000/api';
const TOTAL_USERS = 25;
const USERS_TO_LIKE = 15;
const POST_ID_FOR_LIKES_1 = 1;
const POST_ID_FOR_LIKES_2 = 2;
const POST_ID_FOR_COMMENTS = 1;
```

## Output esperado

El script muestra progreso en tiempo real:

```
🚀 Starting data seeding...

📝 Creating 25 users...
  ✅ Created user 1/25: user1@blog.com
  ✅ Created user 2/25: user2@blog.com
  ...

📚 Fetching existing posts...
✅ Found 5 posts

❤️  Creating likes (first 15 users)...
  ✅ user1@blog.com liked Post #1
  ✅ user1@blog.com liked Post #2
  ...

💬 Creating comments (all 25 users)...
  ✅ user1@blog.com commented on Post #1
  ...

🎉 Data seeding completed successfully!
```

## Troubleshooting

### Error: "Posts 1 or 2 not found"
- Asegúrate de que existan posts en la base de datos
- Verifica los IDs de los posts disponibles
- Modifica las constantes `POST_ID_FOR_LIKES_1` y `POST_ID_FOR_LIKES_2`

### Error: "API request failed: 500"
- Verifica que el backend esté corriendo
- Revisa los logs del backend para errores
- Asegúrate de que la base de datos esté funcionando

### Error: "Failed to create user"
- Puede que el usuario ya exista
- Limpia la base de datos o usa emails diferentes

## Limpieza

Para limpiar los datos de prueba:

```bash
# Desde el backend
docker exec blog-api python manage.py flush --no-input
docker exec blog-api python manage.py migrate
```
