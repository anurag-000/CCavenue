const crypto = require('crypto');
const axios = require('axios');

// Working key and access code from CCAvenue
const workingKey = 'EB48C14CFB60583A445171D675023930';
const accessCode = 'AVPM83MI56AD56MPDA';
const URL = 'https://api.ccavenue.com/apis/servlet/DoWebTrans';

// Sample request payload
const merchantJsonData = {
  customer_name: "Akshay",
  bill_delivery_type: "both",
  customer_mobile_no: 1234567890,
  customer_email_id: "test@avenues.info",
  customer_email_subject: "Test",
  invoice_description: "Test",
  currency: "INR",
  valid_for: 2,
  valid_type: "days",
  amount: 10.0,
  merchant_reference_no: 123456987,
  sub_acc_id: "",
  terms_and_conditions: "terms and condition",
  sms_content: "Pls call 022-2121212121topayyourLegalEntity_Namebill# Invoice_IDfor Invoice_CurrencyInvoice_AmountorpayonlineatPay_Link."
};

const merchantData = JSON.stringify(merchantJsonData);
// console.log("\nRequest Body\n\nJSON DATA:\n", merchantData);

// Encrypt merchant data
function encrypt(plainText, key) {
  const md5Key = crypto.createHash('md5').update(key).digest();
  const iv = Buffer.from([...Array(16).keys()]);
  const cipher = crypto.createCipheriv('aes-128-cbc', md5Key, iv);
  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

// Decrypt response
function decrypt(encryptedText, key) {
  const md5Key = crypto.createHash('md5').update(key).digest();
  const iv = Buffer.from([...Array(16).keys()]);
  const encryptedBuffer = Buffer.from(encryptedText, 'hex');
  const decipher = crypto.createDecipheriv('aes-128-cbc', md5Key, iv);
  let decrypted = decipher.update(encryptedBuffer, 'binary', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

const encryptedData = encrypt(merchantData, workingKey);
// console.log("\nEncrypted Data:\n", encryptedData);

// Final request string
const finalData = `request_type=JSON&access_code=${accessCode}&command=generateQuickInvoice&version=1.1&response_type=JSON&enc_request=${encryptedData}`;

// API Call
axios.post(URL, finalData, {
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  }
})
.then(response => {
  const rawResponse = response.data;
  console.log("\nRaw Response:\n", rawResponse);

  const info = rawResponse.split('&');
  const status1 = info[0].split('=');
  const status2 = info[1].split('=');

  if (status1[1] === '1') {
    console.log("\nRecord Data:\n", status2[1]);
  } else {
    const decrypted = decrypt(status2[1].trim(), workingKey);
    console.log("\nDecrypted Response:\n", decrypted);
  }
})
.catch(error => {
  console.error("API Error:", error.message);
});
