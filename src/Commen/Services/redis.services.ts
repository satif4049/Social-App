import { RedisArgument, SetOptions } from "redis";
import { redisClient } from "../Clints/redis.clint.js";

class RedisServices {
  set = ({
    key,
    value,
    options = {},
  }: {
    key: RedisArgument;
    value: number | RedisArgument;
    options?: SetOptions;
  }) => {
    return redisClient.set(key, value, options);
  };

  get = (key: RedisArgument) => {
    return redisClient.get(key);
  };

  del = (key: RedisArgument) => {
    return redisClient.del(key);
  };

  ttl = (key: RedisArgument) => {
    return redisClient.ttl(key);
  };

  expire = (key: RedisArgument, expireIn: number) => {
    return redisClient.expire(key, expireIn);
  };
  calcTTl = (expiration: number) => {
    let currentTime = Math.floor(Date.now() / 1000);
    return expiration - currentTime;
  };
}

export default  RedisServices
