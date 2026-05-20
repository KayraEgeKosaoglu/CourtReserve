# CourtReserve

CourtReserve is a sports field reservation system. Users can create an account, login, and manage their own field reservations.

## Project Topic

Sports Field Reservation System

## Main Features

- User registration and login
- JWT based authentication
- User-specific reservation list
- Create, read, update, and delete reservations
- Reservation search
- Time conflict control for the same field
- Swagger API documentation
- Unit tests for validation logic

## Technologies

- HTML, CSS, Vanilla JavaScript
- Node.js
- Express.js
- SQLite with sql.js
- JWT
- Swagger UI
- Jest

## Installation

First install dependencies:

```bash
npm install
```

Then start the project:

```bash
npm start
```

If this command does not start the server on Windows, run `START_PROJECT.bat`.

The application runs on:

```text
http://localhost:3000
```

Swagger page:

```text
http://localhost:3000/api-docs
```

Run tests:

```bash
npm test
```

## Usage

1. Register a new user.
2. Login with email and password.
3. Create a field reservation.
4. Edit, delete, or search reservations.
5. Login with another user to check that users only see their own reservations.

## API Endpoints

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
```

### Reservations

These endpoints require JWT token.

```text
GET    /api/reservations
POST   /api/reservations
PUT    /api/reservations/:id
DELETE /api/reservations/:id
```

## Folder Structure

```text
public/        Frontend files
src/           Backend source code
tests/         Unit tests
swagger.yaml   API documentation
package.json   Project dependencies and scripts
```

`node_modules` and `data` folders are not included in submission because they are generated automatically.
