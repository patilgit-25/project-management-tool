# Orbit Project Manager

A full-stack project management application built with the MERN stack (MongoDB, Express, React, Node.js). This tool helps teams organize tasks, visualize progress with Gantt charts, and manage projects efficiently.

## Features

*   **Project Management:** Create, read, update, and delete projects.
*   **Task Tracking:** Comprehensive task management with status tracking.
*   **Gantt Chart:** Visualize project timelines and dependencies.
*   **Kanban Board:** Drag-and-drop task management.
*   **Team Collaboration:** Member management and assignment.
*   **Comments System:** Discuss tasks within the application.
*   **Authentication:** Secure user login and registration using JWT.

## Tech Stack

### Client
*   **Framework:** React (Vite)
*   **Styling:** Tailwind CSS
*   **Routing:** React Router DOM
*   **State/Data:** Axios, Date-fns
*   **UI Components:** React Icons

### Server
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database:** MongoDB (Mongoose)
*   **Authentication:** JSON Web Tokens (JWT), Bcryptjs
*   **Utilities:** Dotenv, CORS

## Getting Started

### Prerequisites
*   Node.js installed
*   MongoDB installed locally or a MongoDB Atlas connection string

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/patilgit-25/project-management-tool.git
    cd project-management-tool
    ```

2.  **Install dependencies:**

    *   **Server:**
        ```bash
        cd server
        npm install
        ```

    *   **Client:**
        ```bash
        cd ../client
        npm install
        ```

3.  **Environment Variables:**
    Create a `.env` file in the `server` directory and add your configuration (e.g., `PORT`, `MONGO_URI`, `JWT_SECRET`).

4.  **Run the Application:**

    *   **Server:**
        ```bash
        cd server
        npm run dev
        ```

    *   **Client:**
        ```bash
        cd client
        npm run dev
        ```

## License

This project is open source.
