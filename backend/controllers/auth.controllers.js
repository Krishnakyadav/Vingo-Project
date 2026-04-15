import User from "../models/user.model.js"
import bcrypt from "bcryptjs"
import gentoken from "../utils/token.js"

export const signUp = async (req, res) =>{
    try {
        const {fullName, email, password,mobile, role}=req.body
        const user = await User.findOne({email})
        if(user){
            return res.status(400).json({message:"User Already exists"})
        }
        if(password.length<6){
            return res.status(400).json({message:"Password must be at least 6 characters"})
        }
        if(mobile.length<10){
            return res.status(400).json({message:"Mobile number must be at least 10 digits"})
        }
        const hashedpassword= await bcrypt.hash(password,10)
        user= await User.create({
            fullName,
            email,
            role,
            mobile,
            password: hashedpassword
        })

        const token= await gentoken(user._id)
        res.cookie("token",token,{
            secure: false,
            sameSite: "strick",
            maxAge: 7*24*60*60*1000,
            httpOnly:true
        })
        return res.status(201).json(user)
    } catch (error) {
        return res.status(500).json(`sign up error ${error}`)
    }
}

export const signIn = async (req, res) =>{
    try {
        const {email, password} = req.body
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({message:"User does not exist"})
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({message:"incorrect password"})
        }
       

        const token= await gentoken(user._id)
        res.cookie("token",token,{
            secure: false,
            sameSite: "strick",
            maxAge: 7*24*60*60*1000,
            httpOnly:true
        })
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json(`sign in error ${error}`)
    }
}

export const signOut = async (req, res) =>{
    try{
        res.clearCookie("token");
        return res.status(200).json({message:"Sign out successfully"})
    }catch(error){
        return res.status(500).json(`sign out error ${error}`)
    }
}