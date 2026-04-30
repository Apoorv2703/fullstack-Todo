import express from "express"
import todoController from "../controller/todoController.js"

let router = express.Router()


router.get("/" , todoController.getTodo )

router.post("/" , todoController.createTodo)



router.put("/:id" , todoController.updateTodo)

router.delete("/:id" , todoController.removeTodo)



export default router