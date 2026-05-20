module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'CourtReserve API',
    version: '1.0.0',
    description: 'REST API for the CourtReserve Sports Field Reservation System.'
  },
  servers: [{ url: 'http://localhost:3000' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      RegisterRequest: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string' }
        }
      },
      LoginRequest: {
        type: 'object',
        properties: {
          email: { type: 'string' },
          password: { type: 'string' }
        }
      },
      ReservationInput: {
        type: 'object',
        required: ['fieldName', 'sportType', 'reservationDate', 'startTime', 'endTime', 'playerCount'],
        properties: {
          fieldName: { type: 'string', example: 'Central Court' },
          sportType: { type: 'string', example: 'Football' },
          reservationDate: { type: 'string', example: '2026-05-22' },
          startTime: { type: 'string', example: '18:00' },
          endTime: { type: 'string', example: '19:00' },
          playerCount: { type: 'integer', example: 10 },
          status: { type: 'string', enum: ['confirmed', 'cancelled', 'completed'] },
          notes: { type: 'string' }
        }
      }
    }
  },
  paths: {
    '/api/auth/register': {
      post: {
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' }
            }
          }
        },
        responses: {
          201: { description: 'User registered' },
          400: { description: 'Invalid input' },
          409: { description: 'Email already registered' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        summary: 'Login and receive a JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: { description: 'Login successful' },
          401: { description: 'Invalid credentials' }
        }
      }
    },
    '/api/reservations': {
      get: {
        summary: 'List current user reservations',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'query',
            name: 'search',
            schema: { type: 'string' }
          }
        ],
        responses: {
          200: { description: 'Reservation list' },
          401: { description: 'Missing or invalid token' }
        }
      },
      post: {
        summary: 'Create a reservation',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ReservationInput' }
            }
          }
        },
        responses: {
          201: { description: 'Reservation created' },
          400: { description: 'Invalid input' },
          409: { description: 'Time conflict' }
        }
      }
    },
    '/api/reservations/{id}': {
      put: {
        summary: 'Update a reservation',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ReservationInput' }
            }
          }
        },
        responses: {
          200: { description: 'Reservation updated' },
          404: { description: 'Reservation not found' },
          409: { description: 'Time conflict' }
        }
      },
      delete: {
        summary: 'Delete a reservation',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
        responses: {
          204: { description: 'Reservation deleted' },
          404: { description: 'Reservation not found' }
        }
      }
    }
  }
};
