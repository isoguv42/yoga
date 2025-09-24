import paypal from "@paypal/checkout-server-sdk";

let payPalEnvironment: paypal.core.LiveEnvironment | paypal.core.SandboxEnvironment | null = null;
let payPalClient: paypal.core.PayPalHttpClient | null = null;

function getCredentials() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing PayPal client credentials in environment.");
  }

  return { clientId, clientSecret };
}

function createEnvironment() {
  const { clientId, clientSecret } = getCredentials();
  const mode = process.env.PAYPAL_ENVIRONMENT ?? "sandbox";

  if (mode === "live") {
    return new paypal.core.LiveEnvironment(clientId, clientSecret);
  }

  return new paypal.core.SandboxEnvironment(clientId, clientSecret);
}

export function getPayPalClient() {
  if (!payPalEnvironment) {
    payPalEnvironment = createEnvironment();
  }

  if (!payPalClient) {
    payPalClient = new paypal.core.PayPalHttpClient(payPalEnvironment);
  }

  return payPalClient;
}

export { paypal };
