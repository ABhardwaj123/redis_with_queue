import express from "express"
import dotenv from "dotenv"
import connectDb from "./lib/db.js"
import User from "./model/user.model.js"
import Redis from "ioredis"
import rateLimiter from "./middleware/ratelimit.js"
import sendEmail from "./lib/sendEmail.js"
import emailQueue from "./queue.js"
dotenv.config()

const PORT = process.env.PORT || 5000
const app = express()
app.use(express.json())

export const redis = new Redis(process.env.REDIS_URL)

app.get("/" , (req , res) => {
    return res.status(200).json({
        message: "hello world"
    })
})

app.post("/create" , async (req , res) => {
    const {name , email , password} = req.body
    await redis.del("user:all")

    const user = await User.create({
        name, email, password
    })

    await emailQueue.add("send-email" , {email})

    return res.json(user)
})

app.get("/get", rateLimiter , async(req , res) => {
    const user = await User.find({})
    return res.json(user)
})


app.get("/get-with-redis" , async(req , res) => {
    const cached = await redis.get("user:all")

    //in redis , key-value pair
    //stored in String type and needs to be parsed in json
    if (cached) {
        const user = JSON.parse(cached)
        return res.json(user)
    }

    const user = await User.find({})
    await redis.set("user:all", JSON.stringify(user))

    return res.json(user)
})



app.listen(PORT , () => {
    connectDb()
    console.log(`server is listening on PORT = {PORT}`)
})