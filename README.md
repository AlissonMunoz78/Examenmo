# examen — Base Expo + Supabase + TanStack Query

Proyecto base que unifica los patrones de **Carros** (TanStack Query, AuthProvider con cache) y **esfot** (arquitectura FSD, react-hook-form, animaciones Reanimated, upload de PDFs).

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Expo SDK 54 + Expo Router v6 |
| UI | React Native + Reanimated 4 |
| Estado servidor | TanStack Query v5 |
| Formularios | react-hook-form |
| Auth + DB | Supabase |
| API REST | Axios |
| Upload archivos | Supabase Storage + expo-document-picker |
| Build APK | EAS Build |

---

## Estructura FSD

```
src/
├── shared/
│   ├── api/
│   │   ├── supabase.ts       ← Cliente Supabase (graceful fallback)
│   │   ├── apiClient.ts      ← Cliente Axios
│   │   └── storageApi.ts     ← Upload PDFs a Supabase Storage
│   └── ui/
│       └── Button.tsx        ← Componente base reutilizable
├── entities/
│   └── item/
│       ├── api/itemApi.ts    ← CRUD de ejemplo (reemplaza con tu entidad)
│       └── model/types.ts
├── features/
│   ├── auth/
│   │   ├── api/authApi.ts
│   │   ├── model/
│   │   │   ├── AuthProvider.tsx   ← Context + TanStack Query
│   │   │   └── useAuth.ts
│   │   └── ui/LoginScreen.tsx
│   └── items/
│       └── model/useItems.ts      ← useQuery + useMutation
├── widgets/                       ← componentes compuestos (agregar según necesidad)
└── pages/                         ← pantallas completas (agregar según necesidad)

app/
├── _layout.tsx                    ← QueryClientProvider + AuthProvider + AuthGate
├── +not-found.tsx
└── (tabs)/
    ├── _layout.tsx                ← Tabs + botón logout
    ├── index.tsx                  ← Home: lista + agregar ítem
    └── registro.tsx               ← Formulario con react-hook-form + PDF upload
```

---

## Setup local

### 1. Instalar dependencias

```bash
npm install
```

> Si babel-plugin-module-resolver no está instalado:
> ```bash
> npm install --save-dev babel-plugin-module-resolver
> ```

### 2. Variables de entorno

Copia `.env.example` a `.env` y rellena:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
EXPO_PUBLIC_API_URL=https://tu-mockapi-o-backend.com/
```

### 3. Iniciar en desarrollo

```bash
npx expo start
```

---

## Generar APK con EAS Build

### Paso 1 — Instalar EAS CLI

```bash
npm install -g eas-cli
```

### Paso 2 — Iniciar sesión en Expo

```bash
eas login
```

### Paso 3 — Inicializar el proyecto en Expo (primera vez)

```bash
eas init
```

Esto genera tu `projectId`. Pégalo en `app.json` → `expo.extra.eas.projectId`.

### Paso 4 — Configurar el package de Android

En `app.json` cambia:
```json
"android": {
  "package": "com.tuusuario.examen"
}
```

### Paso 5 — Build APK de preview (descargable sin Play Store)

```bash
eas build --platform android --profile preview
```

Cuando termine, EAS te da un link para descargar el `.apk` directamente.

### Paso 6 — Build de producción (AAB para Play Store)

```bash
eas build --platform android --profile production
```

---

## Perfiles de build disponibles

| Perfil | Tipo | Uso |
|--------|------|-----|
| `development` | APK con dev client | Para desarrollo con hot-reload |
| `preview` | APK interno | Para compartir y probar |
| `production` | APK / AAB | Para Play Store |

---

## Cómo extender el proyecto

### Agregar una nueva entidad (ej: Proyecto)

1. Crea `src/entities/proyecto/model/types.ts`
2. Crea `src/entities/proyecto/api/proyectoApi.ts`
3. Crea `src/features/proyectos/model/useProyectos.ts` (hooks TanStack Query)
4. Crea tu pantalla en `app/(tabs)/proyectos.tsx`
5. Añade el tab en `app/(tabs)/_layout.tsx`

### Supabase Storage

El bucket por defecto es `documentos`. Créalo en tu proyecto de Supabase con acceso público si necesitas mostrar los archivos.
