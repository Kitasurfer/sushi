# 🍣 Sushi Restaurant App - Архитектура проекта

## 📁 Структура проекта

```
sushi-restaurant-app/
├── apps/
│   ├── web/                 # Next.js фронтенд
│   ├── mobile/             # React Native приложение
│   ├── admin/              # Админ-панель
│   └── voice-assistant/    # Голосовой помощник
├── packages/
│   ├── ui/                 # Общие UI компоненты
│   ├── api-client/         # API клиент
│   ├── shared-types/       # TypeScript типы
│   └── utils/              # Утилиты
├── services/
│   ├── api/                # Backend API (Node.js)
│   ├── voice-ai/           # Сервис голосового AI
│   ├── delivery/           # Сервис доставки
│   └── analytics/          # Аналитика
├── infrastructure/
│   ├── docker/             # Docker конфигурации
│   ├── k8s/                # Kubernetes
│   └── terraform/          # IaC
└── docs/                   # Документация
```

## 🏗️ Технологический стек

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Radix UI
- **State**: Zustand + React Query
- **3D/AR**: Three.js + React Three Fiber
- **Voice**: Web Speech API + Custom AI

### Backend
- **Runtime**: Node.js + Bun
- **Framework**: Fastify
- **Database**: PostgreSQL + Redis
- **ORM**: Prisma
- **Queue**: Bull MQ
- **AI/ML**: OpenAI + Custom Models

### Infrastructure
- **Hosting**: Vercel (Frontend) + Railway (Backend)
- **CDN**: Cloudflare
- **Storage**: AWS S3
- **Monitoring**: Datadog + Sentry

## 🎯 Основные модули

1. **Customer Web App** - Основной сайт для заказов
2. **Voice Assistant** - AI помощник для продаж
3. **Admin Dashboard** - Управление рестораном
4. **Kitchen Display** - Система для кухни
5. **Delivery Tracker** - Отслеживание доставки
6. **Analytics Platform** - Бизнес-аналитика
