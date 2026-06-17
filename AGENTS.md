# AGENTS.md - DentAI Monorepo

> Guidelines for AI coding agents operating in this repository.

## Project Overview

DentAI is a monorepo: **`mobile/`** (Expo SDK 54 / React Native 0.81, TypeScript) and **`backend/`** (Django 4.2, Python, project name `dentist`). No shared code; they communicate via REST API. No CI/CD pipeline. No Cursor or Copilot rules.

## Mobile App (`mobile/`)

### Commands (run from `mobile/`)

```bash
npm start              # Expo dev server
npm run android        # Android
npm run ios            # iOS
npm run web            # Web
npm run lint           # ESLint (expo lint)
npm run format         # Prettier --write
```

There is **no test suite** configured. Do not attempt to run tests.

### TypeScript & Tooling

- **Strict mode** enabled; extends `expo/tsconfig.base`
- **Path alias**: `@/*` maps to `mobile/` root (e.g., `@/components/Header`, `@/store/authStore`)
- **ESLint**: Flat config (`eslint-config-expo/flat`), ignores `dist/`
- **Prettier**: 2-space indent, single quotes, 100 char print width, trailing commas (`es5`), semicolons
- **Babel**: `babel-preset-expo` + `react-native-reanimated/plugin`
- **Metro**: Custom SVG transformer (`react-native-svg-transformer`)
- **React Compiler** experimentally enabled; **New Architecture** enabled
- **Line endings**: LF enforced via `.gitattributes` for all source files
- VSCode auto-organizes imports, auto-fixes lint, auto-sorts members on save

### Code Style

**Imports**: Auto-sorted by VSCode on save. Use `@/` alias for local imports. Named imports for React Native (`import { View, Text } from 'react-native'`). React import not required (JSX transform).

**Components**: Arrow functions assigned to `const` with `export default` at file bottom (some use `export default function`). Component files: PascalCase (`Button.tsx`). Screen files: camelCase (`home.tsx`, `login.tsx`). Sub-components defined in the same file as the parent.

**Styles**: `StyleSheet.create({})` as `const styles` after the component. Inline styles for dynamic/one-off values.

**Types**: Both `type` and `interface` used for props. Inline destructured props common: `({ label }: { label: string })`. Navigation typed as `useNavigation<any>()`.

**Naming**: Variables/functions `camelCase`, components `PascalCase`, constants `UPPER_SNAKE_CASE`, style keys `camelCase`.

**Comments**: Do NOT add comments to mobile code. No `//`, `/* */`, or `{/* */}`. Code should be self-documenting.

**Error handling**: `try/catch` for async ops, `Alert.alert()` for user-facing errors. Empty `catch {}` when errors are handled by store state. Error type often `e: any`.

### State Management (Zustand)

Global state uses **Zustand v5** with 6 stores in `store/`. Barrel export in `store/index.ts` also exports shared `AsyncSlice` interface and `createAsyncSlice()` helper.

| Store | Hook | Purpose |
|---|---|---|
| `authStore.ts` | `useAuthStore` | Auth, login/register/logout, token persistence |
| `userStore.ts` | `useUserStore` | User profile CRUD, password changes |
| `doctorStore.ts` | `useDoctorStore` | Dentist profiles, search, testimonials |
| `appointmentStore.ts` | `useAppointmentStore` | Appointments by status, booking wizard |
| `aiScanStore.ts` | `useAiScanStore` | AI dental scan, image analysis, history |
| `patientStore.ts` | `usePatientStore` | Patient profile, medical records |

**Store patterns**: `create<Interface>((set, get) => ({...}))`. Every store includes `isLoading`, `error`, `clearError()`. Async actions: `set({ isLoading: true, error: null })` before, `set({ isLoading: false })` after. Errors normalized via `normalizeError()` from `@/services/apiClient`.

### Navigation

Hybrid routing: Expo Router `Stack` as root layout (`app/_layout.tsx`), React Navigation `createNativeStackNavigator` for 54 screens in a flat stack (`app/index.tsx`). Bottom tabs via `createBottomTabNavigator` in `MainTabs.tsx` (5 tabs: Home, Appointments, Explore, AI Model, Profile). String-based: `navigation.navigate('ScreenName')`.

### API Client (`services/apiClient.ts`)

Axios-based with base URL `http://10.0.2.2:8000`. Request interceptor adds Bearer token from AsyncStorage. Response interceptor handles 401 with automatic token refresh and request queuing. Exports: `apiClient`, `getStoredTokens`, `storeTokens`, `clearTokens`, `normalizeError`.

### Key Libraries

`react-native-reanimated`, `react-native-gesture-handler`, `expo-linear-gradient`, `react-native-svg`, `@google/generative-ai`, `axios`, `i18n-js` + `expo-localization`, `@expo-google-fonts/mulish`, `@react-native-async-storage/async-storage`, `expo-image-picker`, `expo-audio`

### Theme System (`theme/`)

- **Typography** (`typography.ts`): Named styles (h1-h4, bodyLarge/body/bodySmall, label, caption, button, display). Primary font: Mulish. `fontFamily`: regular, medium, semiBold, bold.
- **Colors** (`colors.ts`): `gradientBrand: ['#0095CF', '#04CF9E']`. Background `#FFFFFF`/`#F8FAFC`. Text: `#1F2937`/`#6B7280`/`#9CA3AF`.
- **Spacing** (`spacing.ts`): xs(4) through xxxl(32), `screenPadding(20)`, `sectionGap(24)`, `cardRadius(16)`, `buttonRadius(12)`.

## Backend (`backend/`)

### Commands (run from `backend/`)

```bash
python -m venv venv && venv\Scripts\activate   # Setup (Windows)
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver                      # Dev server (port 8000)

black .                                         # Format (88 char, default config)
isort .                                         # Sort imports (default config)
flake8 .                                        # Lint (default config)
mypy .                                          # Type check (default config)

python manage.py test                           # All tests
python manage.py test apps.users                # Single app
python manage.py test apps.users.tests.AuthenticationTests                        # Single class
python manage.py test apps.users.tests.AuthenticationTests.test_login_and_cookies  # Single test
coverage run manage.py test && coverage report  # With coverage
```

Note: Black, isort, flake8, and mypy have **no config files** -- they all run with defaults.

Only `apps/users/tests.py` has actual tests; `apps/patient/tests.py` and `apps/portofolio/tests.py` are empty stubs.

### Environment Variables (`backend/.env`)

```
DATABASE_URL=postgresql://...    # Falls back to SQLite if unset
EMAIL_HOST_PASSWORD=<password>   # Falls back to console email backend
FRONTEND_URL=http://localhost:3000
AI_MODEL_URL=http://127.0.0.1:9000/api/v1/predict
```

`SECRET_KEY` and `DEBUG=True` are hardcoded in `dentist/settings.py`.

### Code Style

- **PEP 8** with Black (88 char), isort, `.editorconfig` (4-space indent, LF, UTF-8, trim whitespace)
- **Django project**: `dentist/` (settings, urls, celery, wsgi, asgi). `DJANGO_SETTINGS_MODULE = 'dentist.settings'`
- **Apps**: `apps/users/`, `apps/patient/`, `apps/portofolio/` (note: misspelled "portfolio")
- **API structure**: Each app has `api/` subpackage with `views.py`, `serializers.py`, `urls.py`. App-level `permissions.py`. Business logic in `api/services.py` (patient app).
- **Views**: Class-based -- `ModelViewSet` with `@action` decorators, `APIView` for one-off endpoints. Permission classes set per action in `get_permissions()`.
- **Serializers**: `ModelSerializer` with explicit `fields` lists. Nested serializers for related models. Validation in `validate_<field>()` or `validate()`.
- **Models**: Custom user model `apps.users.User` (AbstractUser + email, phone_number, profile_picture, is_email_verified). `EmailBackend` for email/username login.
- **Auth**: JWT via `djangorestframework-simplejwt`. Dual: cookie-based `CookieJWTAuthentication` + header `Bearer`. Cookie-setting login at `/api/auth/login/`.
- **URL prefixes**: `/api/users/`, `/api/auth/`, `/api/patient/`, `/api/portofolio/`
- **API docs**: `/api/schema/swagger/`, `/api/schema/redoc/` (drf-spectacular)
- **Error responses**: DRF `Response` with explicit `status` codes. `{"detail": "..."}` or `{"error": "..."}` patterns.
- Celery configured (`dentist/celery.py`) with Redis backend, but not actively used yet.
- Email templates in `templates/` (HTML for password reset, verification, appointments, etc.).

### Commit Messages

Follow conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, etc.
