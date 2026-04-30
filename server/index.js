import express from "express"
import todoRoutes from "./Routes/todoRoutes.js"
import connectDb from "./config/dbConfig.js"

let app = express()

let PORT = process.env.PORT || 2600

connectDb()



app.use(express.json())
app.use(express.urlencoded())

// Serve frontend static files from ../frontend (when running from project root)
app.use(express.static("frontend"))

app.listen(PORT , ()=>{
    console.log(`server is running on  :${PORT}`);
    
})

app.use("/api/todo" , todoRoutes )
