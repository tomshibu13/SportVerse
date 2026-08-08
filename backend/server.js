require("dotenv").config();

const app = require("./src/app");

const connectDB = require("./config/db");
const PORT = process.env.PORT || 5000;

async function startServer() {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on ${PORT}`);
    });
}

startServer();