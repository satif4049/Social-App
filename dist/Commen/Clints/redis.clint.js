import { createClient } from "redis";
import { redisConfig } from "../../Configs/redis.config.js";
export const redisClient = createClient(redisConfig);
redisClient.on("error", (error) => {
    console.error("Redis Client Error:", error);
});
export const redisConnection = async () => {
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }
        console.log("Redis Connected Successfully");
    }
    catch (error) {
        console.error("Redis Connection Failed:", error);
        throw error;
    }
};
