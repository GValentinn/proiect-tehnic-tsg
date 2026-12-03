# Student Document Management

A full-stack web application for managing student records, generating PDF documents, collecting signatures, and viewing signed documents in an administration page.

## Features

- Create and save student records
- Generate PDF documents automatically
- Upload a PNG or JPG signature
- Draw a signature directly in the browser
- Preview and download signed PDFs
- View signed documents in the admin page
- Delete documents from the admin page, if the delete functionality has been implemented in the backend

## Technologies

- React
- Vite
- JavaScript
- HTML
- CSS
- NestJS
- TypeScript
- PostgreSQL
- TypeORM
- PDFKit
- Docker Compose

## Project Structure

```text
proiect-tehnic-tsg/
├── backend/
│   ├── src/
│   │   ├── app.controller.ts
│   │   ├── app.module.ts
│   │   ├── document.entity.ts
│   │   ├── documents.controller.ts
│   │   ├── student.entity.ts
│   │   └── students.controller.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── AdminPage.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── SignatureCanvas.jsx
│   │   └── main.jsx
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Prerequisites

Install the following tools:

- Git
- Node.js
- npm
- Docker and Docker Compose

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/GValentinn/proiect-tehnic-tsg.git
cd proiect-tehnic-tsg
```

### 2. Start PostgreSQL

From the project root, run:

```bash
docker compose up -d
```

The database is configured with these local development settings:

- Host: `localhost`
- Port: `5432`
- Database: `students_db`
- Username: `postgres`
- Password: `postgres`

To stop the database container:

```bash
docker compose down
```

### 3. Install and start the backend

In a terminal, run:

```bash
cd backend
npm install
npm run start:dev
```

The backend runs at:

```text
http://localhost:3000
```

Keep this terminal open while using the application.

### 4. Install and start the frontend

Open a second terminal from the project root, then run:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually:

```text
http://localhost:5173
```

## Usage

### Student form

1. Open the application in your browser.
2. Enter the student's name, email, course, and any optional notes.
3. Upload a PNG or JPG signature, or draw one using the canvas.
4. Submit the form to save the student and generate a PDF document.

### Administration page

1. Select **Admin** in the navigation.
2. Review the signed documents.
3. Select **View PDF** to preview a document.
4. Select **Download** to download a document.
5. Select **Delete** to remove a document, if deletion has been implemented in the backend.

## API Endpoints

### Students

- `POST /students` — creates a student
- `GET /students` — retrieves students

### Documents

- `GET /documents/signed` — retrieves signed documents
- `POST /documents/generate/:studentId` — generates a PDF for a student
- `POST /documents/:id/signature` — uploads a signature
- `GET /documents/:id/pdf` — previews or downloads a PDF
- `GET /documents/:id/signature` — retrieves a signature image
- `DELETE /documents/:id` — deletes a document, if this endpoint has been implemented

Generated PDFs and signature images are stored in the `uploads/` directory. Student and document records are stored in PostgreSQL.

## Production Notes

The frontend and backend use `http://localhost:3000` for local API requests. Update the API URLs and configure production environment settings before deploying the application.

Build the frontend:

```bash
cd frontend
npm run build
```

Build the backend:

```bash
cd backend
npm run build
```

## Security

The database credentials in the local Docker Compose configuration are intended for development. Use secure credentials and environment variables for deployment.

Before making the application publicly available, add authentication and authorization. Restrict the administration page and document deletion endpoint to authorized administrators.

## Author

GValentinn