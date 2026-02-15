// server.js
require("dotenv").config();
const app = require("./app"); // this means there MUST be app.js next to server.js

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
