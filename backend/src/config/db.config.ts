import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

const connectDB = async () => {
    try {

        if (!process.env.DB_URI) {
            console.log("DB URL Not Found In .env")
            return;
        };

        await mongoose.connect(`${process.env.DB_URI}`);
        console.log(`DB CONNECTED SUCCESSFUL`);

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
        };

        console.log(`DB CONNECTION FAILED`);
        process.exit(1);
    }
};

export default connectDB;