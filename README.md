# 🍣 Sushi Restaurant Platform

Ein modernes, vollständig funktionsfähiges Sushi-Restaurant-System mit KI-Integration, gebaut mit Next.js, Node.js und einer Microservices-Architektur.

## ✨ Features

### 🎨 Frontend (Next.js)
- **Responsive Design** - Optimiert für alle Geräte
- **Framer Motion Animationen** - Flüssige, professionelle Animationen
- **Parallax Scrolling** - Interaktive Scroll-Effekte
- **Video Modal** - Sushi-Zubereitungsvideos
- **Gradient Text & Glowing Buttons** - Moderne UI-Elemente
- **Performance-optimiert** - Schnelle Ladezeiten

### 🚀 Backend Services
- **API Service** (Port 3000) - Hauptgeschäftslogik
- **Voice AI Service** (Port 3003) - KI-Sprachassistent
- **Web App** (Port 3002) - Frontend-Anwendung

### 🤖 KI-Integration
- **Voice Assistant** - Sprachbestellungen (Mock-Modus)
- **Smart Recommendations** - Personalisierte Menüvorschläge
- **Order Intelligence** - Optimierte Bestellabwicklung

### 📊 Features
- ✅ **Benutzerauthentifizierung** - JWT-basiert
- ✅ **Menüverwaltung** - Dynamische Speisekarten
- ✅ **Warenkorb-System** - Persistente Shopping-Erfahrung
- ✅ **Bestellmanagement** - Echtzeitverfolgung
- ✅ **Lieferservice** - Tracking und Optimierung
- ✅ **Admin Dashboard** - Vollständige Verwaltung
- ✅ **Redis Caching** - Schnelle Datenabfrage
- ✅ **PostgreSQL** - Robuste Datenspeicherung

## 🛠 Technologie-Stack

### Frontend
- **Next.js 14** - React Framework
- **TypeScript** - Typsicherheit
- **Tailwind CSS** - Utility-First CSS
- **Framer Motion** - Animationen
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Fastify** - Web Framework
- **Prisma** - ORM
- **PostgreSQL** - Datenbank
- **Redis** - Caching
- **JWT** - Authentifizierung

### DevOps
- **Turbo** - Monorepo Management
- **pnpm** - Package Manager
- **TypeScript** - Typsicherheit
- **ESLint** - Code Quality

## 🚀 Schnellstart

### Voraussetzungen
```bash
# Node.js 18+ installieren
# PostgreSQL installieren
# Redis installieren (optional für Entwicklung)
```

### Installation
```bash
# Repository klonen
git clone <repository-url>
cd sushi-restaurant-app

# Dependencies installieren
npm install

# Environment Variables konfigurieren
cp .env.example .env.local
# Bearbeiten Sie .env.local mit Ihren Einstellungen

# Entwicklungsserver starten
npm run dev
```

### Zugangspunkte
- 🌐 **Web App**: http://localhost:3002
- 🔧 **API**: http://localhost:3000
- 🎤 **Voice AI**: http://localhost:3003
- 📚 **API Docs**: http://localhost:3000/documentation

## 🎯 Aktueller Status

### ✅ Fertiggestellt
- [x] Projekt-Setup und Konfiguration
- [x] Hero-Section mit erweiterten Animationen
- [x] Responsive Design mit Parallax-Effekten
- [x] API-Architektur mit Microservices
- [x] JWT-Authentifizierung
- [x] Datenbankschema mit Prisma
- [x] Redis-Integration für Caching
- [x] Voice AI Mock-Service
- [x] Erweiterte CSS-Animationen
- [x] Video-Modal-Funktionalität
- [x] Scroll-basierte Animationen

### 🔄 In Entwicklung
- [ ] Vollständige Menü-Integration
- [ ] Warenkorb-Persistierung
- [ ] Payment-Integration (Stripe)
- [ ] Bestellverfolgung in Echtzeit
- [ ] Admin Dashboard
- [ ] OpenAI Integration für Voice AI
- [ ] SMS-Benachrichtigungen via Twilio

## 🎨 UI/UX Highlights

### Animationen
- **Parallax Scrolling** - Hintergrund bewegt sich beim Scrollen
- **Floating Elements** - Schwebende Sushi-Emojis mit Physics
- **Gradient Animations** - Farbverläufe mit sanften Übergängen
- **Hover Effects** - Interaktive Button-Effekte mit Glow
- **Loading States** - Smooth Übergänge zwischen Zuständen
- **Bounce-In Animations** - Spielerische Eingangsanimationen
- **Shimmer Effects** - Moderne Loading-Indikatoren

### Design-System
- **Orange/Red Farbschema** - Appetitanregende Farben
- **Glass Effects** - Moderne Transparenz-Effekte mit Backdrop-Blur
- **Rounded Corners** - Freundliche, moderne Formen
- **Shadow System** - Mehrstufige Schatten für Tiefe
- **Typography** - Optimierte Schriftgrößen und -gewichte
- **Gradient Backgrounds** - Dynamische Hintergrundfarbverläufe

## 🔧 Entwicklung

### Scripts
```bash
# Alle Services starten
npm run dev

# Nur Frontend
npm run dev:web

# Nur API
npm run dev:api

# Build für Produktion
npm run build

# Tests ausführen
npm run test

# Linting
npm run lint

# TypeScript Check
npm run type-check
```

### Architektur
```
sushi-restaurant-app/
├── apps/
│   └── web/                 # Next.js Frontend
│       ├── src/
│       │   ├── components/  # React Komponenten
│       │   ├── app/        # App Router Pages
│       │   └── lib/        # Utilities
├── services/
│   ├── api/                # Hauptgeschäfts-API
│   │   ├── src/
│   │   │   ├── routes/     # API Routen
│   │   │   ├── middleware/ # Auth & Validation
│   │   │   └── utils/      # Database & Utils
│   └── voice-ai/           # KI-Sprachservice
│       └── src/
│           ├── routes/     # Voice API Routen
│           └── services/   # AI Services
├── packages/
│   └── shared/             # Geteilte Utilities
└── docs/                   # Dokumentation
```

## 🔒 Sicherheit

- **JWT Authentication** - Sichere Token-basierte Authentifizierung
- **Rate Limiting** - Schutz vor DDoS und Missbrauch
- **CORS Configuration** - Konfigurierter Cross-Origin-Schutz
- **Input Validation** - Schutz vor SQL Injection und XSS
- **Environment Variables** - Sichere Konfigurationsverwaltung
- **Admin Role System** - Rollenbasierte Zugriffskontrolle

## 📈 Performance

- **Next.js Optimizations** - Automatische Code-Splitting und SSR
- **Redis Caching** - Schnelle In-Memory-Datenabfrage
- **Image Optimization** - Next.js Image-Komponente
- **Bundle Analysis** - Größen-Monitoring und Tree-Shaking
- **Lazy Loading** - Bedarfsgeladene Komponenten
- **Turbo Build System** - Monorepo-optimierte Builds

## 🔍 Monitoring & Analytics

- **Error Handling** - Comprehensive Error Management mit Stack Traces
- **Structured Logging** - JSON-basierte Logs mit Pino
- **Health Checks** - Service-Überwachung für alle Komponenten
- **Performance Metrics** - Response Time und Memory Usage Tracking
- **API Documentation** - Swagger/OpenAPI Integration

## 🌟 Aktuelle Verbesserungen

### Hero-Section Enhancements
- ✨ **Erweiterte Animationen** - Parallax, Float, Pulse-Glow
- 🎬 **Video-Modal** - Interaktive Video-Präsentation
- 🎨 **Gradient-Text** - Animierte Farbverläufe
- 📱 **Mobile-Optimiert** - Responsive Design für alle Geräte
- 🔄 **Scroll-Animationen** - Scroll-basierte Parallax-Effekte

### CSS-System Improvements
- 🎭 **Custom Animations** - Float, Pulse-Glow, Shimmer, Bounce-In
- 🌈 **Gradient System** - Animierte Farbverläufe
- ✨ **Glass Effects** - Backdrop-Blur-Effekte
- 💫 **Button Enhancements** - Glow-Effekte und Hover-Animationen
- 📏 **Consistent Spacing** - Verbessertes Design-System

## 🚨 Bekannte Probleme & Lösungen

### Port-Konflikte
- **Problem**: Services konkurrieren um Ports
- **Lösung**: Automatische Port-Zuordnung implementiert
- **Status**: ✅ Gelöst

### API Schema Validation
- **Problem**: Fastify Schema-Validierung Fehler
- **Status**: 🔄 In Bearbeitung

### Voice AI Service
- **Problem**: OpenAI API-Key fehlt
- **Workaround**: Mock-Modus aktiviert
- **Status**: ⚠️ Konfiguration erforderlich

## 🛣 Roadmap

### Phase 1 - Core Features (Aktuell)
- [x] Basis-Setup und Architektur
- [x] Hero-Section mit Animationen
- [x] API-Grundlagen
- [ ] Vollständige Menü-Integration
- [ ] Warenkorb-Funktionalität

### Phase 2 - E-Commerce
- [ ] Payment-Integration (Stripe)
- [ ] Bestellverfolgung
- [ ] Benutzerkonten
- [ ] Admin Dashboard

### Phase 3 - KI & Automation
- [ ] OpenAI Voice Assistant
- [ ] Smart Recommendations
- [ ] Automated Customer Service
- [ ] Predictive Analytics

### Phase 4 - Skalierung
- [ ] Multi-Tenant Support
- [ ] Mobile App
- [ ] Advanced Analytics
- [ ] International Expansion

## 🤝 Contributing

1. Fork das Repository
2. Erstelle einen Feature Branch (`git checkout -b feature/amazing-feature`)
3. Committe deine Änderungen (`git commit -m 'Add amazing feature'`)
4. Push zum Branch (`git push origin feature/amazing-feature`)
5. Öffne eine Pull Request

### Development Guidelines
- **TypeScript** - Alle neuen Files in TypeScript
- **ESLint** - Code muss Linting-Rules erfüllen
- **Testing** - Neue Features benötigen Tests
- **Documentation** - API-Änderungen dokumentieren

## 📞 Support

Bei Fragen oder Problemen:
- 📧 Email: support@sushi-meister.de
- 💬 Discord: [Server Link]
- 📖 Docs: [Documentation URL]

## 📝 License

Dieses Projekt ist unter der MIT License lizenziert - siehe die [LICENSE.md](LICENSE.md) Datei für Details.

---

**🍣 Sushi Meister Platform** - Wo Tradition auf Technologie trifft
