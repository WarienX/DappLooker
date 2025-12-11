import { loadConfig, startServer } from "./bootstrap";


console.log("Hello from TypeScript!");

const main = async () => {
    await loadConfig();

    await startServer();
}
main();