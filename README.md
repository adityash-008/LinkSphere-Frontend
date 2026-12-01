
# LinkSphere

A full-stack networking platform built using the MERN stack that enables users to discover people, build connections, manage profiles, and communicate in real time.

[![Live Demo](https://img.shields.io/badge/Live-Demo-22c55e?style=for-the-badge)](https://linksphere-frontend-by5g.onrender.com/)
[![Backend](https://img.shields.io/badge/Backend-Repository-181717?style=for-the-badge&logo=github)](https://github.com/adityash-008/LinkSphere-Backend)

## Tech Stack

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-5A0EF8?style=for-the-badge&logo=daisyui&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)

## Overview

LinkSphere is a full-stack networking application designed to simplify user discovery, connection management, and real-time communication.

The frontend is built with React and Vite, uses Redux Toolkit for state management, and communicates with a Node.js and Express backend through REST APIs and Socket.IO.

## Key Features

- **Secure Authentication:** User registration and login using JWT-based authentication.
- **User Discovery:** Discover and explore other users on the platform.
- **Connection Requests:** Send, accept, and reject connection requests.
- **Profile Management:** View and manage personal profiles.
- **Real-Time Messaging:** Communicate with connected users using Socket.IO.
- **State Management:** Centralized application state using Redux Toolkit.

## System Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[React Frontend]
    B <-->|REST API / Axios| C[Node.js + Express]
    B <-->|Socket.IO| C
    C <-->|Mongoose| D[(MongoDB)]
```

The frontend and backend are maintained in separate repositories and deployed independently on Render.


## Project Structure

```text
LinkSphere-Frontend/
├── public/                    # Static assets and branding
├── src/
│   ├── components/
│   │   ├── Body.jsx           # Main application layout
│   │   ├── Chat.jsx           # Real-time messaging
│   │   ├── Connections.jsx    # User connections
│   │   ├── EditProfile.jsx    # Profile editing
│   │   ├── Feed.jsx           # User discovery feed
│   │   ├── Footer.jsx         # Application footer
│   │   ├── Login.jsx          # User login
│   │   ├── NavBar.jsx         # Navigation bar
│   │   ├── Profile.jsx        # User profile
│   │   ├── Requests.jsx       # Connection requests
│   │   ├── Signup.jsx         # User registration
│   │   └── UserCard.jsx       # User card component
│   ├── utils/
│   │   ├── appStore.js        # Redux store
│   │   ├── connectionHelpers.js
│   │   ├── constants.js       # API configuration
│   │   ├── feedSlice.js       # Feed state management
│   │   ├── socket.js          # Socket.IO configuration
│   │   └── userSlice.js       # User state management
│   ├── App.jsx                # Root component
│   ├── index.css              # Global styles
│   └── main.jsx               # Application entry point
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```


## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Running LinkSphere backend

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/adityash-008/LinkSphere-Frontend.git
   ```

2. Navigate to the project directory:

   ```bash
   cd LinkSphere-Frontend
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

Make sure the backend is running and the frontend API configuration points to the correct backend URL.

### Production Build

```bash
npm run build
```

## Deployment

The application is deployed on Render.

- [Live Application](https://linksphere-frontend-by5g.onrender.com/)
- [Backend Repository](https://github.com/adityash-008/LinkSphere-Backend)

Note: The application may take some time to load if the hosting service is waking up from inactivity.

## Backend Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Socket.IO

## Author

**Aditya Sharma**

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github)](https://github.com/adityash-008)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/aditya-sharma-27135b329/)
