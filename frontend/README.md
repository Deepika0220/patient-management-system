# Patient Management System

## Project Overview
The Patient Management System is a web application designed to manage patient records, billing details, and payment status.

## Technologies Used
- Frontend: React, Vite, Redux Toolkit
- Backend: NestJS, Node.js
- Database: PostgreSQL
- ORM: TypeORM
- API Testing: Thunder Client

## Features
- User registration and login
- Dashboard with patient and billing summaries
- Add, view, update, and delete patient records
- Search patients by name
- Filter patients by gender
- Create and manage bills
- Track Pending, Paid, Failed, and Cancelled bill statuses
- Simulated demo payment workflow

## Demo Payment Notice
This project uses simulated payments for demonstration purposes. No real payment gateway, personal banking information, or real money transactions are involved.

## How to Run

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

## Database
Create a PostgreSQL database named `patient_management`.

Configure the database credentials in `backend/.env`.

## Project Purpose
Developed as a demonstration project for learning full-stack web development, REST APIs, database operations, and state management.