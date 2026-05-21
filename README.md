🚨 Crisis Network – Real-Time Emergency Reporting & Crisis Management Platform

Crisis Network is a full-stack web application developed to help citizens, volunteers, and administrators manage emergency situations efficiently through real-time reporting, live updates, and location-based crisis tracking.

The platform enables users to report incidents with GPS coordinates, monitor emergency alerts, and coordinate disaster response activities using a modern responsive interface and real-time communication system.

🌐 Live Demo
🔗 Frontend Live Link
https://crisis-network-hub.onrender.com

🔗 Backend API
https://crisis-network.onrender.com

🔗 GitHub Repository
https://github.com/Sivanagaraju8182/crisis-network

✨ Key Features
👤 User Authentication System (Register/Login)
🛡️ Role-Based Access Control
Citizen
Volunteer
Admin
📍 Real-Time Crisis Reporting with GPS Location
🗺️ Interactive Map-Based Emergency Tracking
🔔 Live Updates using Socket.IO
📊 Admin Dashboard for Monitoring Reports
📱 Fully Responsive User Interface
☁️ Cloud Deployment using Render
🗄️ PostgreSQL Database Integration with Neon
🛠️ Technologies Used
Frontend Technologies
React.js
Vite
JavaScript (ES6+)
CSS3
Axios
React Router DOM
Backend Technologies
Node.js
Express.js
Socket.IO
JWT Authentication
bcryptjs
CORS
Database
PostgreSQL
Neon Database
Deployment & Tools
Render
GitHub
Git
VS Code
📂 Project Structure
CRISIS-NETWORK/
│
├── client/
│   ├── public/
│   │   ├── manifest.json
│   │   └── sw.js
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ReportCard.jsx
│   │   │   ├── ReportForm.jsx
│   │   │   └── Toast.jsx
│   │   │
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   │
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MapPage.jsx
│   │   │   ├── Register.jsx
│   │   │   └── VolunteerPage.jsx
│   │   │
│   │   ├── utils/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   └── reports.js
│   │
│   ├── database_migration.sql
│   ├── db.js
│   ├── server.js
│   └── package.json
│
└── README.md
⚙️ Installation & Setup:
1️⃣ Clone Repository:
git clone https://github.com/Sivanagaraju8182/crisis-network.git
cd crisis-network
2️⃣ Install Frontend Dependencies:
cd client
npm install
3️⃣ Install Backend Dependencies:
cd ../server
npm install

🔑 Environment Variables:
Create .env file inside the server folder:
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_secret_key
PORT=5000

CLIENT_URL=http://localhost:5173
▶️ Run the Project
Start Backend Server
cd server
node server.js
Start Frontend
cd client
npm run dev
🚀 Future Enhancements
AI-Based Disaster Prediction
Image Upload Support
Push Notifications
SMS & Email Alerts
Mobile Application
Multi-Language Support
👨‍💻 Developed By
Adipudi Sivanagarju|2026 batch|open to work
Full Stack Developer passionate about building real-world applications using modern web technologies.

Skills:
React.js
Node.js
Express.js
PostgreSQL
JavaScript
REST APIs
Full Stack Development

GitHub:
https://github.com/Sivanagaraju8182

⭐ Support
If you like this project, give this repository a ⭐ on GitHub.
