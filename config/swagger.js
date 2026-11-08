import swaggerJsdoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Social Commerce API",
      version: "1.0.0",
      description: "API documentation for the Social Commerce platform",
    },

    servers: [
      {
        url: "/",
      },
    ],
  },

  apis: ["./app.js", "./routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;