# Sell-or-Buy (Angular CRUD App)

Full-stack web application built with **Angular**, **Node.js/Express**, and **MongoDB**.  
Provides authentication, CRUD functionalities, form validation, and error handling.  

⚠️ *Note: The project is currently under development and not yet complete.*

---

## Installation

Follow these steps to run the project locally:

### Server

1. Navigate to the server directory:
    ```sh
    cd server
    ```
2. Install dependencies:
    ```sh
    npm install
    ```
3. Start the server:
    ```sh
    npm start
    ```

### Client

1. Navigate to the client directory:
    ```sh
    cd client/sell-or-buy
    ```
2. Install dependencies:
    ```sh
    npm install
    ```
3. Start the client application:
    ```sh
    ng serve
    ```
The application will be available at [http://localhost:4200](http://localhost:4200).

### Database

1. Make sure **MongoDB** is installed and running locally.  
2. Default configuration expects:
    ```sh
    mongodb://localhost:27017
    ```

---

## Application Overview

### Public Section (Unauthenticated Users)
- **Home Page** → `/home-page`
- **Login Page** → `/auth/login`
- **Register Page** → `/auth/register`

### Private Section (Authenticated Users)
- **Catalog Page** → `/catalog` – Displays all records  
- **Create Record Page** → `/create` – Authenticated users can create a record  
- **Profile Page** → `/auth/profile` – Shows user’s email and created records  
- **Details Page** → `/catalog/:id` – Shows details; owners can edit or delete  
- **Edit Record Page** → `/catalog/:id/edit` – Owners can update existing records  

---

## Data Validation

- Angular’s built-in **form validation**  
- Required fields, min/max length checks, and other constraints  

---

## Error Handling

- Server errors return clear error messages  
- Errors are displayed in the UI to guide the user  

---

## Tech Stack

- **Frontend:** Angular, TypeScript  
- **Backend:** Node.js, Express  
- **Database:** MongoDB  

---

## Status

The project is a work in progress and under development.

