const { Client } = require("mollie-api-typescript");

const getMollieClient = () => {
  const apiKey = process.env.MOLLIE_API_KEY;

  if (!apiKey || !/^(test|live)_[A-Za-z0-9]+$/.test(apiKey)) {
    const error = new Error("A valid MOLLIE_API_KEY is required.");
    error.statusCode = 503;
    throw error;
  }

  if (process.env.NODE_ENV !== "production" && !apiKey.startsWith("test_")) {
    const error = new Error("Use a Mollie test API key outside production.");
    error.statusCode = 503;
    throw error;
  }

  return new Client({
    security: {
      apiKey
    }
  });
};

const getPaymentWebhookUrl = () => {
  const publicApiUrl = process.env.PUBLIC_API_URL;

  if (!publicApiUrl) {
    const error = new Error(
      "PUBLIC_API_URL must be an HTTPS URL reachable by Mollie webhooks."
    );
    error.statusCode = 503;
    throw error;
  }

  let url;
  try {
    url = new URL(publicApiUrl);
  } catch {
    const error = new Error("PUBLIC_API_URL must be a valid HTTPS URL.");
    error.statusCode = 503;
    throw error;
  }

  if (url.protocol !== "https:" || url.username || url.password || url.search ||
      url.hash || url.pathname !== "/" ||
      ["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
    const error = new Error("PUBLIC_API_URL must be a public HTTPS origin.");
    error.statusCode = 503;
    throw error;
  }

  return `${url.origin}/api/payments/webhook`;
};

module.exports = {
  getMollieClient,
  getPaymentWebhookUrl
};
