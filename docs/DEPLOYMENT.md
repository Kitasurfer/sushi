# 🚀 Deployment Guide

## Production Deployment

### 1. Vercel (Frontend)

**Автоматический deployment через GitHub:**

1. Push код в GitHub репозиторий
2. Подключите репозиторий в Vercel
3. Настройте переменные окружения:
   ```
   NEXT_PUBLIC_API_URL=https://api.sushi-meister.de
   NEXT_PUBLIC_VOICE_WS_URL=wss://voice.sushi-meister.de
   ```
4. Deploy!

### 2. Railway (Backend Services)

**Для API и Voice AI сервисов:**

```bash
# Установите Railway CLI
npm install -g @railway/cli

# Логин
railway login

# Создайте проект
railway init

# Добавьте сервисы
railway add

# Deploy
railway up
```

**Необходимые сервисы в Railway:**
- PostgreSQL
- Redis
- API Service (Node.js)
- Voice AI Service (Node.js)

### 3. Настройка домена

1. **Cloudflare DNS:**
   ```
   A    @              76.76.21.21     (Vercel)
   A    api            railway-ip      (Railway)
   A    voice          railway-ip      (Railway)
   ```

2. **SSL сертификаты** автоматически через Cloudflare

### 4. Environment Variables (Production)

**API Service:**
```env
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=<strong-secret>
STRIPE_SECRET_KEY=sk_live_...
SMTP_HOST=smtp.sendgrid.net
SMTP_USER=apikey
SMTP_PASS=SG...
```

**Voice AI Service:**
```env
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=...
PINECONE_ENVIRONMENT=production
ALLOWED_ORIGINS=https://sushi-meister.de
```

### 5. Monitoring & Analytics

1. **Sentry** для error tracking
2. **Datadog** для monitoring
3. **Google Analytics** для web analytics
4. **Posthog** для product analytics

### 6. Backup Strategy

```bash
# Автоматический backup PostgreSQL
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup_*.sql s3://sushi-backups/
```

### 7. CI/CD Pipeline

**.github/workflows/deploy.yml:**
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm test
      - run: pnpm lint

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: railway up
```

## 🔒 Security Checklist

- [ ] Все secrets в environment variables
- [ ] HTTPS везде
- [ ] Rate limiting настроен
- [ ] CORS правильно настроен
- [ ] SQL injection защита (Prisma)
- [ ] XSS защита (React)
- [ ] CSRF токены
- [ ] Регулярные security updates

## 📊 Performance Optimization

1. **CDN для статики** (Cloudflare)
2. **Image optimization** (Next.js Image)
3. **Database indexes** оптимизированы
4. **Redis caching** для частых запросов
5. **WebP/AVIF** для изображений

## 🚨 Monitoring Alerts

Настройте алерты для:
- Response time > 500ms
- Error rate > 1%
- Database connections > 80%
- Disk usage > 80%
- Failed payments

## 📱 Mobile App Deployment

### iOS (App Store)
1. Build с Expo EAS
2. TestFlight для тестирования
3. App Store submission

### Android (Google Play)
1. Build AAB с Expo EAS
2. Internal testing track
3. Production release

## 🔄 Rollback Plan

В случае проблем:
```bash
# Vercel
vercel rollback

# Railway
railway rollback

# Database
pg_restore -d $DATABASE_URL backup_latest.sql
```

## 📞 Support Contacts

- **DevOps**: devops@sushi-meister.de
- **Emergency**: +49 xxx xxx xxxx
- **Monitoring**: status.sushi-meister.de
