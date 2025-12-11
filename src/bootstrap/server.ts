import express from 'express';
import router from '../routes';
const serverConfig = process.env;

export const startServer = async () => {
    const app = express();
    app.use(express.json());
    app.use(router);

    const PORT = serverConfig.PORT;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}