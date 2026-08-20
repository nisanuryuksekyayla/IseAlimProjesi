const axios = require('axios');
const https = require('https');

async function test() {
  try {
    const ts = Date.now();
    const email = 'test' + ts + '@gmail.com';
    console.log("Registering...", email);
    
    const regRes = await axios.post('http://localhost:5004/api/AdayAuth/register', {
      adSoyad: "Test",
      email: email,
      sifre: "123456",
      telefon: "123",
      cvDosyaYolu: "path"
    });
    console.log("Registered!");
    
    const loginRes = await axios.post('http://localhost:5004/api/AdayAuth/login', {
      email: email,
      sifre: "123456"
    });
    
    const token = loginRes.data.token;
    console.log("Token received.");
    
    console.log("Fetching listem...");
    try {
      const listRes = await axios.get('http://localhost:5004/api/AdayCv/listem', {
        headers: { Authorization: 'Bearer ' + token }
      });
      console.log("List data:", listRes.data);
    } catch(e) {
      console.log("List error status:", e.response?.status);
      console.log("List error data:", e.response?.data);
      console.log("List error headers:", e.response?.headers);
    }
  } catch(e) {
    console.log("Error:", e.message);
    if(e.response) {
       console.log("Response data:", e.response.data);
    }
  }
}

test();
