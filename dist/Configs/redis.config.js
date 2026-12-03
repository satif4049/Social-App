import envConfig from "./env.config.js";
if (!envConfig.redis.url) {
    throw new Error("Redis URL is missing in environment variables");
}
export const redisConfig = {
    url: envConfig.redis.url,
};
