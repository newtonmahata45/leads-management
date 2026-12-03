import { jest } from "@jest/globals";
import request from "supertest";

// Configure environment before importing the application
process.env.API_KEY = "newton_supabase_api_key";

// Mock the service layer to prevent actual database operations
const mockServices = {
  createLead: jest.fn(),
  getLeads: jest.fn(),
  getLeadById: jest.fn(),
  updateLead: jest.fn(),
};

jest.unstable_mockModule("../src/services/lead.service.js", () => mockServices);

// Import app after registering the mock
const { default: app } = await import("../src/app.js");

describe("API Authentication Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const protectedEndpoints = [
    { method: "get", path: "/api/leads" },
    { method: "post", path: "/api/leads" },
    {
      method: "get",
      path: "/api/leads/550e8400-e29b-41d4-a716-446655440000",
    },
    {
      method: "patch",
      path: "/api/leads/550e8400-e29b-41d4-a716-446655440000",
    },
  ];

  describe("Missing API Key", () => {
    test.each(protectedEndpoints)(
      "$method $path should reject requests without an API key",
      async ({ method, path }) => {
        const response = await request(app)[method](path);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
          "Unauthorized: Invalid API key"
        );
      }
    );
  });

  describe("Invalid API Key", () => {
    test.each(protectedEndpoints)(
      "$method $path should reject requests with an invalid API key",
      async ({ method, path }) => {
        const response = await request(app)
          [method](path)
          .set("x-api-key", "wrong-api-key");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      }
    );
  });

  describe("Valid API Key", () => {
    test("should allow authenticated requests", async () => {
      mockServices.getLeads.mockResolvedValue({
        leads: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0,
        },
      });

      const response = await request(app)
        .get("/api/leads")
        .set("x-api-key", process.env.API_KEY);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockServices.getLeads).toHaveBeenCalledTimes(1);
    });
  });
});