# 🚀 GenZEd LMS - Production Ready MERN Stack Learning Management System

A comprehensive, production-ready Learning Management System built with the MERN stack (MongoDB, Express.js, React, Node.js). Features live classes, payment integration, real-time collaboration, and role-based access control.

## ✨ Features

### 🎓 **Student Features**
- Interactive dashboard with real-time data
- Course enrollment and progress tracking
- Live class participation with video/audio
- Interactive whiteboard and chat
- Assessment and quiz system
- Achievement and gamification system

### 👨‍🏫 **Teacher Features**
- Course creation and management
- Batch management with student limits
- Live class scheduling and management
- Earnings dashboard and payout tracking
- Student progress monitoring
- Content upload and management

### 🔧 **Admin Features**
- Complete platform monitoring
- User management (students, teachers, admins)
- Revenue analytics and reporting
- System configuration and settings
- Payment and payout management

### 💳 **Payment Integration**
- Cashfree payment gateway integration
- Revenue sharing (40:60 and 60:40 splits)
- Automated payout processing
- Payment verification and webhooks

### 🎥 **Live Classes**
- Real-time video streaming
- Interactive whiteboard with synchronization
- Live chat with emojis and file sharing
- Attendance tracking and recording
- Screen sharing capabilities

## 🏗️ Architecture

### **Backend Stack (MERN)**
- **Node.js** + **Express.js** + **TypeScript**
- **MongoDB** database with **Mongoose ODM**
- **JWT** authentication with role-based access control
- **Socket.io** for real-time features
- **Cashfree SDK** for payment processing
- **bcryptjs** for password hashing

### **Frontend Stack**
- **React.js** + **TypeScript** + **Vite**
- **Tailwind CSS** + **shadcn/ui** for styling
- **React Query** for data fetching
- **Zustand** for state management
- **Socket.io Client** for real-time updates
- **React Router** for navigation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas (cloud) or MongoDB 5.0+ (local)
- Redis 7+ (optional, for caching)
- Docker & Docker Compose (for production)

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Praveenkanna16/ll.git
   cd pakkafinallms copy
   ```

2. **Backend Setup**
   ```bash
   cd lms-backend
   npm install
   cp .env.example .env
   # Edit .env with your MongoDB URI and other settings
   npm start
   ```

3. **Frontend Setup**
   ```bash
   cd LMS-Project
   npm install
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173 or http://localhost:8081
   - Backend API: http://localhost:5002/api

## 🐳 Production Deployment

### Using Docker Compose

1. **Configure Environment**
   ```bash
   cp backend/.env.production .env
   # Edit with your production values
   ```

2. **Deploy**
   ```bash
   cd backend
   ./deploy.sh production
   ```

3. **Monitor**
   ```bash
   ./monitor.sh check
   ```

### Manual Deployment

1. **Database Setup**
   ```bash
   # Run migrations
   npx sequelize-cli db:migrate

   # Seed data (optional)
   npx sequelize-cli db:seed:all
   ```

2. **Start Services**
   ```bash
   # Start backend
   npm run build
   npm start

   # Start frontend (in separate terminal)
   cd frontend && npm run build && npm run preview
   ```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Database (MongoDB)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/genzed-lms

# JWT Configuration
JWT_SECRET=genzed_lms_jwt_secret_key_2024_production_ready
JWT_EXPIRES_IN=30d

# Cashfree Payment Gateway
CASHFREE_APP_ID=your_cashfree_app_id
CASHFREE_SECRET_KEY=your_cashfree_secret_key
CASHFREE_API_URL=https://api.cashfree.com/pg
CASHFREE_WEBHOOK_SECRET=your_webhook_secret

# Server Configuration
PORT=5002
NODE_ENV=development

# Frontend URL (for payment redirects)
FRONTEND_URL=http://localhost:5173
```

#### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5002/api
VITE_SOCKET_URL=http://localhost:5002
VITE_CASHFREE_APP_ID=your_cashfree_app_id
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Courses
- `GET /api/courses` - List courses (public)
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (teachers only)
- `PUT /api/courses/:id` - Update course

### Batches
- `GET /api/batches` - List batches
- `GET /api/batches/:id` - Get batch details
- `POST /api/batches` - Create batch
- `PUT /api/batches/:id` - Update batch

### Payments
- `POST /api/payments/create-order` - Create payment order
- `GET /api/payments/status/:orderId` - Get payment status
- `GET /api/payments/my-payments` - Get user payments
- `POST /api/payments/webhook` - Payment webhook

### Live Classes
- `GET /api/live-classes` - List live classes
- `POST /api/live-classes/:id/start` - Start live class
- `POST /api/live-classes/:id/end` - End live class

## 🔐 Authentication & Authorization

The system uses JWT tokens with role-based access control:

- **Student**: Can enroll in courses, participate in live classes, view progress
- **Teacher**: Can create courses, manage batches, conduct live classes
- **Admin**: Full system access, user management, analytics

## 💳 Payment Integration

### Cashfree Integration Features
- Order creation and payment processing
- Webhook verification for payment status
- Revenue sharing calculation (40:60 and 60:40 splits)
- Automatic teacher earnings tracking
- Payout management with admin approval

### Payment Flow
1. Student selects course and clicks "Enroll"
2. Backend creates Cashfree order with course details
3. Frontend redirects to Cashfree payment page
4. Cashfree processes payment and redirects back
5. Backend verifies payment via webhook
6. System automatically enrolls student on successful payment

## 🎥 Live Classes

### Real-time Features
- **Video Streaming**: Teacher and student video feeds
- **Interactive Whiteboard**: Real-time drawing and annotations
- **Live Chat**: Text messaging with file sharing
- **Screen Sharing**: Teacher can share screen
- **Attendance Tracking**: Automatic join/leave detection
- **Session Recording**: Automatic recording for later viewing

### Technical Implementation
- **Socket.io** for real-time communication
- **WebRTC** for peer-to-peer video streaming
- **Canvas API** for whiteboard functionality
- **MediaRecorder API** for session recording

## 📈 Monitoring & Analytics

### Built-in Monitoring
- Health check endpoints (`/health`)
- Comprehensive logging with Winston
- Performance monitoring
- Error tracking and alerting

### Analytics Dashboard (Admin)
- User registration trends
- Course enrollment statistics
- Revenue and payment analytics
- Live class participation metrics
- System performance metrics

## 🧪 Testing

### End-to-End Testing
```bash
# Run all tests
./test-e2e.sh all

# Test specific components
./test-e2e.sh auth    # Authentication
./test-e2e.sh api     # API endpoints
./test-e2e.sh payments # Payment integration
./test-e2e.sh security # Security measures
```

### Monitoring
```bash
# Check system health
./monitor.sh health

# View service logs
./monitor.sh logs backend

# Check resource usage
./monitor.sh resources

# Run security audit
./monitor.sh security
```

## 🔒 Security Features

### Authentication & Authorization
- JWT tokens with expiration
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Rate limiting on sensitive endpoints

### Data Protection
- SQL injection prevention with Sequelize
- XSS protection headers
- CSRF protection
- Input validation and sanitization

### Infrastructure Security
- SSL/TLS encryption (HTTPS)
- Security headers (HSTS, CSP, etc.)
- Firewall configuration
- Regular security audits

## 📁 Project Structure

```
GenZEd-LMS/
├── lms-backend/              # Node.js API server
│   ├── config/              # Database and app configuration
│   ├── controllers/         # Request handlers (auth, admin, teacher, student, payments)
│   ├── middleware/          # Authentication and validation middleware
│   ├── models/              # MongoDB models with Mongoose
│   ├── routes/              # API routes (auth, admin, teacher, student, payments)
│   ├── services/            # Business logic and Socket.io manager
│   ├── .env.example         # Environment variables template
│   ├── package.json
│   ├── server.js            # Main server file
│   └── setup.sh             # Setup script
├── LMS-Project/             # React frontend application
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # Reusable UI components (ui, layout, live-class, etc.)
│   │   ├── contexts/        # React contexts (Auth, Notifications)
│   │   ├── hooks/           # Custom React hooks (auth, payment, socket)
│   │   ├── pages/           # Application pages (auth, admin, teacher, student)
│   │   ├── services/        # API service layer
│   │   ├── stores/          # State management (auth, class, UI)
│   │   └── types/           # TypeScript type definitions
│   ├── .env                 # Frontend environment variables
│   ├── components.json      # shadcn/ui configuration
│   ├── package.json
│   ├── tailwind.config.ts   # Tailwind CSS configuration
│   ├── tsconfig.json        # TypeScript configuration
│   └── vite.config.ts       # Vite build configuration
├── .gitignore              # Git ignore rules
├── README.md               # This documentation
└── test-e2e.sh             # End-to-end testing script
```

## 🚀 Deployment Options

### 1. Docker Compose (Recommended)
```bash
cd backend
./deploy.sh production
```

### 2. Manual Deployment
```bash
# Backend
cd backend
npm run build
npm start

# Frontend (separate server)
cd frontend
npm run build
npm run preview
```

### 3. Cloud Deployment
- **AWS**: ECS Fargate + RDS + CloudFront
- **GCP**: Cloud Run + Cloud SQL + Load Balancer
- **Azure**: Container Instances + Database + CDN

## 📞 Support & Documentation

### API Documentation
- Swagger/OpenAPI documentation available at `/api/docs`
- Postman collection included in `/docs` folder

### Troubleshooting
- Check logs: `./monitor.sh logs`
- Health check: `curl http://localhost:3001/health`
- Database status: `./monitor.sh health`

### Contributing
1. Fork the repository
2. Create feature branch
3. Make changes
4. Run tests: `./test-e2e.sh all`
5. Submit pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by leading LMS platforms like Udemy and Vedantu
- Thanks to the open-source community for excellent tools and libraries

---

**🎓 Ready to revolutionize online education? Deploy your LMS today!**
