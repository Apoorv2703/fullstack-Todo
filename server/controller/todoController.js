import Todo from "../Model/todoModel.js"

let getTodo = async(req , res)=>{

    let todo = await Todo.find()

    if(!todo){
        res.status(400).json({
            message : "Todo not Found"
        })
    }

    res.status(200).json(todo)
}

let createTodo = async(req , res)=>{

    let {title , description} = req.body

    if(!title || !description){
        res.status(404).json({
            message : "fill both"
        })
    }

    let newTodo = await Todo.create({title , description})

    if(!newTodo){
        res.status(404).json({
            message : "Todo not Created"
        })
    }

    res.status(201).json(newTodo)
}

let updateTodo = async(req , res)=>{

    let updatedTodo = await Todo.findByIdAndUpdate(req.params.id , req.body ,  { new: true })

    if(!updatedTodo){
        res.status(400).json({
            message : "Todo not updated"
        })
    }

    res.status(200).json(updatedTodo)
}


let removeTodo = async(req , res)=>{
  await Todo.findByIdAndDelete(req.params.id)

  res.status(200).json({
    _id : req.params.id ,
    message  : "Todo Deleted"
  })
}

let todoController = {getTodo ,  updateTodo , createTodo , removeTodo}

export default todoController