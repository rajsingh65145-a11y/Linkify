const {v4:uuidv4}=require('uuid')
const User=require('../models/user')
const  {setUser}=require('../service/auth')

async function handleUserSignup(req,res){
    const {name,email,password}=req.body
    await User.create({
        name,
        email,
        password
    });

    return res.redirect("/")
}

async function handleUserLogin(req,res){
    const {email,password}=req.body
   const user= await User.findOne({
        email,
        password
    });
    if(!user)
        return res.render("login",{
            error:"invalid email or password"
        })

       const token= setUser(user)
        res.cookie("token",token)/*Login par cookie set hoti hai: controllers/user.js me login hone par user ka token browser cookie me save kiya jaata hai: */
       // return res.redirect("/")
     //  return res.json({token})
       

     return res.redirect("/")
}


module.exports={
    handleUserSignup,
    handleUserLogin
}



    
