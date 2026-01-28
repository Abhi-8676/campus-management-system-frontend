# Campus Resource & Event Management System (HackOverFlow)

## 🚀 Overview
A comprehensive web-based platform designed to streamline campus operations, including event management, resource booking, club administration, and user collaboration. Built with the MERN stack, it offers robust role-based access control for Admins, Organizers, and Participants.

## ✨ Key Features

### 🔐 Authentication & Security
- **Secure Access:** JWT-based authentication with bcrypt password hashing.
- **Role-Based Access Control (RBAC):** Distinct permissions for Admins, Organizers, and Participants.
- **Verification:** Email OTP verification system.

### 📅 Event Lifecycle Management
- **Creation & Workflow:** Create events with Draft, Pending, Approved, and Completed states.
- **Collaboration:** Support for multi-club collaborative events.
- **Registration:** Participant registration with capacity management.
- **Budgeting:** Track allocated vs. spent budgets for events.

### 🏢 Resource Booking System
- **Inventory:** Manage rooms, labs, and equipment.
- **Smart Booking:** Real-time availability checking with automatic conflict detection.
- **Approval Flow:** Request and approval workflow for restricted resources.

### 👥 Club & Community
- **Club Management:** Create clubs, manage members, and assign leadership roles.
- **Communication:** In-app messaging (Direct & Group chats).
- **Profiles:** User profiles with activity history and community badges.

### 📊 Analytics & Insights
- **Dashboards:** Visual analytics for event participation, resource utilization, and budget usage.
- **Reporting:** Export data to CSV and Excel formats.

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, TailwindCSS, Zustand (State Management), Axios, React Router.
- **Backend:** Node.js, Express.js, MongoDB, Mongoose.
- **Tools:** Docker, Nginx, Nodemailer.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (Local or Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd HackOverFlow
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Configure Environment Variables
   cp .env.example .env
   # Edit .env with your MONGODB_URI and JWT_SECRET
   
   # Start Server
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   
   # Configure Environment Variables
   cp .env.example .env
   
   # Start Client
   npm run dev
   ```

4. **Access the Application**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000`

## 📂 Project Structure

```
HackOverFlow/
├── frontend/           # React Client
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page views
│   │   ├── services/   # API integration
│   │   └── context/    # Global state (Zustand)
├── backend/            # Express API
│   ├── controllers/    # Request logic
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API endpoints
│   └── middleware/     # Auth & Validation
└── docker-compose.yml  # Container orchestration
```## Database Schema

### User
- Personal information (name, email, department)
- Authentication credentials
- Role and permissions
- Club memberships
- Profile preferences

### Event
- Event details and metadata
- Organizer and collaborative clubs
- Participant registration
- Budget and approval tracking
- Status workflow (draft → pending → approved → completed)

### Resource
- Resource information and location
- Booking management
- Status tracking
- Approval configuration

### Booking
- Resource reservation details
- Time-slot management
- Booking status
- Approval workflow

### Club
- Club information and category
- Member and leader management
- Club events
- Contact information

## Future Enhancements

1. **In-App Messaging System**
   - One-to-one messaging
   - Group chats for clubs/events
   - Real-time notifications

2. **Advanced Analytics**
   - Event participation trends
   - Resource utilization reports
   - Budget analytics
   - CSV/Excel export

3. **Multi-Club Collaboration**
   - Joint event management
   - Cross-club permissions
   - Contribution tracking

4. **Notifications & Reminders**
   - Event reminders
   - Booking status updates
   - Approval notifications
   - Email notifications

5. **Cloud Deployment**
   - Docker containerization
   - Kubernetes orchestration
   - AWS/Azure deployment
   - CI/CD pipeline

## Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Create a Pull Request

## License

MIT License - feel free to use this project for educational and commercial purposes.

## Support

For issues or questions, please open an issue in the repository.
