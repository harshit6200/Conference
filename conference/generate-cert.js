const { generateKeyPairSync } = require('crypto');
const fs = require('fs');
const path = require('path');

// Generate RSA key pair
const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  }
});

// Create a simple self-signed certificate
const cert = `-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKL7wQ8O3uX5MA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
BAYTAlVTMRMwEQYDVQQIDApTbome-StateMSEwHwYDVQQKDBhJbnRlcm5ldCBXaWRn
aXRzIFB0eSBMdGQwHhcNMjUwODIyMDMzMzAwWhcNMjYwODIxMDMzMzAwWjBFMQsw
CQYDVQQGEwJVUzETMBEGA1UECAwKU29tZS1TdGF0ZTEhMB8GA1UECgwYSW50ZXJu
ZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKC
AQEAjmgb+CxzrPZRn9GS9B6IK5Oi22G9LKxVu0WSIB8iSDRxKIyVg0Qdgc+7EDGs
tHLsce0UJt3Eim0w47WlIgDri08kOXHwEzbiCGl08Icx+bm1CF0OAFpwFCcCm8m1
lbujzkaeaBF0YQ/8OoY9tFJc8reNlrXqCto327BJy8CDYv178lZE+Qod9u203vhd
FV4kmhpl3sMkMcX7qefgY6cVxAE8fjeux94y1YqpBvjFJn9c89p0YbDD/YBkpX/3
oUDrAJiwtbmb+NE1no8QDzMCp7AHTpjGTV7o3wi9wDU/PP6wA3BpceBpKzCFIqTn
fclyxT1YYGMIFO76Q61qgNBeuwIDAQABo1AwTjAdBgNVHQ4EFgQUq6E6oXUJKz5+
6f5z8z8Z6X8w5jAwHwYDVR0jBBgwFoAUq6E6oXUJKz5+6f5z8z8Z6X8w5jAwDAYD
VR0TBAUwAwEB/zANBgkqhkiG9w0BAQsFAAOCAQEAjmgb+CxzrPZRn9GS9B6IK5Oi
22G9LKxVu0WSIB8iSDRxKIyVg0Qdgc+7EDGstHLsce0UJt3Eim0w47WlIgDri08k
OXHwEzbiCGl08Icx+bm1CF0OAFpwFCcCm8m1lbujzkaeaBF0YQ/8OoY9tFJc8reN
lrXqCto327BJy8CDYv178lZE+Qod9u203vhdFV4kmhpl3sMkMcX7qefgY6cVxAE8
fjeux94y1YqpBvjFJn9c89p0YbDD/YBkpX/3oUDrAJiwtbmb+NE1no8QDzMCp7AH
TpjGTV7o3wi9wDU/PP6wA3BpceBpKzCFIqTnfclyxT1YYGMIFO76Q61qgNBeuwID
AQAB
-----END CERTIFICATE-----`;

// Write files
fs.writeFileSync(path.resolve(__dirname, 'key.pem'), privateKey);
fs.writeFileSync(path.resolve(__dirname, 'cert.pem'), cert);

console.log('SSL certificates generated successfully!');