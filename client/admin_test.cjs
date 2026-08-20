const axios = require('axios');

async function test() {
  try {
    const loginRes = await axios.post('http://localhost:5004/api/AdminAuth/login', {
      email: "admin@isealim.com",
      sifre: "123456"
    });
    
    const token = loginRes.data.token;
    console.log("Admin token received.");
    
    console.log("Fetching IseAlim list...");
    try {
      const listRes = await axios.get('http://localhost:5004/api/IseAlim', {
        headers: { Authorization: 'Bearer ' + token }
      });
      console.log("List data status:", listRes.status);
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
