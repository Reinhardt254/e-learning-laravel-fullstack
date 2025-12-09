# eLearning Platform

Welcome to the **eLearning Platform** – a modern web application built with **Laravel** (for the backend) and **React** (for the frontend). This site is designed to provide a seamless online learning experience.

## Features

- User authentication and management (Laravel & React)
- Course creation, enrollment, and progress tracking
- Video lessons, quizzes, and assignments
- RESTful API backend (Laravel)
- Interactive and responsive UI (React)
- Admin panel for managing courses and users

## Getting Started

### Prerequisites

- PHP (>= 8.0)
- Composer
- Node.js (>= 14)
- NPM or Yarn
- MySQL or other supported database

### Backend Setup (Laravel)

1. Clone the repository:
    ```
    git clone https://github.com/yourusername/elearning-platform.git
    cd elearning-platform
    ```
2. Install dependencies:
    ```
    composer install
    ```
3. Copy `.env.example` to `.env` and edit your settings:
    ```
    cp .env.example .env
    ```
4. Generate app key and migrate database:
    ```
    php artisan key:generate
    php artisan migrate
    ```
5. Start the Laravel server:
    ```
    php artisan serve
    ```

### Frontend Setup (React)

1. Go to the frontend directory:
    ```
    cd frontend
    ```
2. Install dependencies:
    ```
    npm install
    ```
    or
    ```
    yarn install
    ```
3. Start the development server:
    ```
    npm start
    ```
    or
    ```
    yarn start
    ```

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## License

This project is licensed under the MIT License.

