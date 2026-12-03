import { redisClient } from "../Clints/redis.clint.js";
class RedisServices {
    set = ({ key, value, options = {}, }) => {
        return redisClient.set(key, value, options);
    };
    get = (key) => {
        return redisClient.get(key);
    };
    del = (key) => {
        return redisClient.del(key);
    };
    ttl = (key) => {
        return redisClient.ttl(key);
    };
    expire = (key, expireIn) => {
        return redisClient.expire(key, expireIn);
    };
    calcTTl = (expiration) => {
        let currentTime = Math.floor(Date.now() / 1000);
        return expiration - currentTime;
    };
}
export default RedisServices;
