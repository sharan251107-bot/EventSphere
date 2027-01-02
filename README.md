# Description
EventSphere is an Event Management System developed using HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB. It allows users to explore events, register for events, generate QR code registration passes, verify registrations, manage attendance, and export registration and attendance reports."
# Project Structure
EventSphere


    ├── server.js
    ├── package.json
    ├── .gitignore
    ├── models/
    │       ├── event.js
    │       └── registration.js
    └── public/
            |__ index.html
            |__ style.css
            |__ script.js

# EventSphere
https://eventsphere-3-x637.onrender.com/
## Features

- User-friendly event management dashboard.
- Create and manage events.
- Online event registration.
- QR Code generation for registration tickets.
- QR Code-based attendance verification.
- View registered participants.
- Track event attendance.
- Generate attendance reports.
- Store event and registration details in MongoDB.

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript, Bootstrap
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **QR Code:** QR Code Generation
- **Version Control:** Git and GitHub
- **Deployment:** Render

## Installation and Setup

1. Clone the repository:

  git clone https://github.com/sharan251107-bot/EventSphere.git


2. Navigate to the project folder:

```bash
cd EventSphere
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file and configure:

```env
MONGO_URI=mongodb+srv://EventSphereuser:1234@cluster0.ts2aq5d.mongodb.net/EventSphere?retryWrites=true&w=majority
PORT=5000
```

5. Start the server:

```bash
npm start
```

## Future Enhancements

- Email notifications for event registration.
- Advanced event analytics.
- Improved QR code scanning.
- User authentication and login system.

## Author

Sharan S

GitHub: https://github.com/sharan251107-bot

LinkedIn: https://linkedin.com/in/sharan-s-b889a637b

## Project Status

Developed as an Event Management System project.
