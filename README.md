# Patient Management System

## Project Overview
A full-stack web application developed to manage patient information, billing records, and payment statuses.

## Technologies Used
- **Frontend:** React, Vite, Redux Toolkit
- **Backend:** NestJS, Node.js
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **API Testing:** Thunder Client

## Features
- User registration and login
- Dashboard with patient and billing summaries
- Add, view, edit, and delete patient records
- Search and filter patients
- Create and manage bills
- Track payment statuses
- Simulated demo payment workflow

## Demo Payment
This project uses a simulated payment workflow for educational purposes. No real money or personal banking information is involved.

## Installation and Setup

### Backend
```bash
cd backend
npm install
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Database Setup
1. Install PostgreSQL.
2. Create a database named `patient_management`.
3. Configure the database credentials in `backend/.env`.

## Project Purpose
Created as a college project to demonstrate full-stack web development, REST API integration, database management, and state management.
