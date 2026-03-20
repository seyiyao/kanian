// src/core/utils/secret-manager.js

/**
 * 🔑 Secret-Manager Wrapper
 * - Kann erweitert werden (AWS Secrets Manager, Azure Key Vault, HashiCorp Vault, etc.)
 * - Default: ENV-basierter Mock
 */

async function getSecret(secretRef) {
  if (!secretRef) return null;

  // 🟢 1. ENV Mock (z. B. SECRET_MYDB=geheimesPasswort)
  const envKey = `SECRET_${secretRef.toUpperCase()}`;
  if (process.env[envKey]) {
    return process.env[envKey];
  }

  // 🟡 2. AWS Secrets Manager (optional)
  if (process.env.AWS_REGION && process.env.AWS_ACCESS_KEY_ID) {
    try {
      const { SecretsManagerClient, GetSecretValueCommand } = require('@aws-sdk/client-secrets-manager');
      const client = new SecretsManagerClient({ region: process.env.AWS_REGION });
      const command = new GetSecretValueCommand({ SecretId: secretRef });
      const response = await client.send(command);
      if (response.SecretString) {
        return response.SecretString;
      }
    } catch (err) {
      console.warn(`⚠️ AWS Secret konnte nicht geladen werden (${secretRef}):`, err.message);
    }
  }

  // 🟡 3. Platzhalter für andere Systeme (Azure / Vault)
  // if (process.env.AZURE_KEYVAULT_NAME) { ... }

  console.warn(`⚠️ Kein Secret gefunden für "${secretRef}"`);
  return null;
}

module.exports = {
  getSecret
};
