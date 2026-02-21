const redis = require("redis");

const client = redis.createClient({
    url: "redis://localhost:6379",
});

client.connect();

client.on("connect",()=>{
    console.log("Redis connected");
});

client.on("error", err => {
  console.error("Redis error", err);
});

module.exports = client;