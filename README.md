# LinkSphere

```{=html}
<p align="center">
```
`<img src="./public/linksphere-logo-transparent.png" alt="LinkSphere Logo" width="420"/>`{=html}
```{=html}
</p>
```
```{=html}
<h3 align="center">
```
Connect. Chat. Collaborate.
```{=html}
</h3>
```
```{=html}
<p align="center">
```
A full-stack MERN social networking platform where users can connect,
chat in real time, and build meaningful professional relationships.
```{=html}
</p>
```

------------------------------------------------------------------------

## 📑 Table of Contents

-   About
-   Features
-   Tech Stack
-   Architecture
-   Project Structure
-   Getting Started
-   Environment Variables
-   API Overview
-   Screenshots
-   Future Enhancements
-   Author

------------------------------------------------------------------------

# 📖 About

**LinkSphere** is a full-stack MERN social networking platform built as
a **solo project** over **2 months**. It enables users to discover new
people, send connection requests, build meaningful connections, and
communicate through secure real-time messaging.

The application focuses on secure authentication using **JWT + HTTP-only
cookies**, password hashing with **bcrypt**, real-time communication
using **Socket.IO**, and a modern UI built with **React**, **Tailwind
CSS**, and **DaisyUI**.

------------------------------------------------------------------------

# ✨ Features

## 🔐 Secure Authentication

-   Email & Password authentication
-   JWT with HTTP-only cookies
-   Password hashing using bcrypt
-   Protected routes

## 👤 Smart User Feed

-   Personalized feed
-   Hides existing connections
-   Hides pending requests
-   Prevents duplicate interactions

## 🤝 Connection Management

-   Send requests
-   Accept / Reject requests
-   View pending requests
-   View connections
-   Prevent duplicate requests

## 💬 Real-Time Chat

-   One-to-one messaging
-   Socket.IO powered
-   Only connected users can chat

## 📝 Profile Management

-   Edit profile
-   Name
-   Photo
-   Age
-   Gender
-   Bio
-   Skills

## 🎨 Modern UI

-   React
-   Tailwind CSS
-   DaisyUI
-   Light/Dark Theme
-   Desktop optimized

## ✅ Validation

-   Client-side validation
-   Server-side validation
-   Meaningful error messages

------------------------------------------------------------------------

# 🛠 Tech Stack

  Category          Technologies
  ----------------- -------------------------------------------
  Frontend          React, React Router, Redux Toolkit, Axios
  Styling           Tailwind CSS, DaisyUI
  Backend           Node.js, Express.js
  Database          MongoDB, Mongoose
  Authentication    JWT, HTTP-only Cookies, bcrypt
  Real-time         Socket.IO
  Version Control   Git, GitHub

------------------------------------------------------------------------

# 🏗 Architecture

``` text
React + Redux Toolkit
        │
      Axios
        │
Node.js + Express
        │
JWT Authentication
        │
 Socket.IO
        │
 MongoDB + Mongoose
```

------------------------------------------------------------------------

# 📂 Project Structure

## Frontend

``` text
src/
 ├── components/
 ├── utils/
 ├── App.jsx
 ├── main.jsx
 └── index.css
```

## Backend

``` text
src/
 ├── config/
 ├── controllers/
 ├── middlewares/
 ├── models/
 ├── routes/
 ├── utils/
 └── app.js
```

------------------------------------------------------------------------

# 🚀 Getting Started

``` bash
git clone https://github.com/adityash-008/LinkSphere-Frontend
cd LinkSphere-Frontend
npm install
npm run dev
```

Backend

``` bash
git clone https://github.com/adityash-008/LinkSphere-Backend
cd LinkSphere-Backend
npm install
npm start
```

------------------------------------------------------------------------

# ⚙ Environment Variables

Backend `.env`

``` env
PORT=
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=
```

Frontend `.env`

``` env
VITE_BASE_URL=
```

------------------------------------------------------------------------

# 🔌 API Overview

-   Authentication
    -   Login
    -   Signup
    -   Logout
-   Profile
    -   View Profile
    -   Edit Profile
-   Feed
    -   User Feed
-   Requests
    -   Send Request
    -   Review Request
    -   Pending Requests
-   Connections
    -   My Connections
-   Chat
    -   Real-time Messaging

------------------------------------------------------------------------

# 📸 Screenshots

Add screenshots here:

-   Login
-   Signup
-   Feed
-   Profile
-   Edit Profile
-   Connection Requests
-   Connections
-   Chat
-   Theme

------------------------------------------------------------------------

# 🔮 Future Enhancements

-   Mobile responsiveness
-   Loading indicators
-   Toast notifications
-   Media sharing in chat
-   Cloud image uploads
-   Group chat
-   Push notifications

------------------------------------------------------------------------

# 👨‍💻 Author

**Aditya Sharma**

-   GitHub: https://github.com/adityash-008
-   LinkedIn: https://www.linkedin.com/in/aditya-sharma-27135b329/

------------------------------------------------------------------------

⭐ If you like this project, consider giving it a star.
