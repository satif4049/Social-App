import envConfig from "./env.config.js";
if (!envConfig.database.db_uri_local) {
    throw new Error("Redis URL is missing in environment variables");
}
export const dbConfig = envConfig.database.db_uri_local;
