import Note from "../model/Note.js";
import mongoose from "mongoose";

export const createNote = async (req, res, next) => {
try{
    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        return next(error);
    }
const { title, content } = req.body;
if (!title || !content) {
    const error = new Error("Title and content are required");
    error.statusCode = 400;
    return next(error);
}
const note = await Note.create({
    createdBy: req.user._id,
    title,
    content,
});
res.status(201).json({
    success: true,
    note,
});
}
catch(error){
    next(error);
}

}
export const getNotes = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
            const error = new Error("Invalid user ID");
            error.statusCode = 400;
            return next(error);
        }
        const notes = await Note.find({ createdBy: req.user._id });
        res.status(200).json({
            success: true,
            notes,
        });
    }
    catch (error) {
        next(error);
    }   
}
export const updateNote=async(req,res,next)=>{
    try {
        if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
            const error = new Error("Invalid user ID");
            error.statusCode = 400;
            return next(error);
        }
        const { id } = req.params;
        const { title, content } = req.body;
        if (!title || !content) {
            const error = new Error("Title and content are required");

            error.statusCode = 400;
            return next(error);
        }
        const note = await Note.findOneAndUpdate(
            { _id: id, createdBy: req.user._id },
            { title, content },
            { new: true }
        );
        if (!note) {
            const error = new Error("Note not found");  
            error.statusCode = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            note,
        });
    }
    catch (error) {
        next(error);
    }   
}
export const deleteNote=async(req,res,next)=>{
    try {
        if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
            const error = new Error("Invalid user ID");
            error.statusCode = 400;
            return next(error);
        }
        const { id } = req.params;
        const note = await Note.findOneAndDelete({ _id: id, createdBy: req.user._id });
        if (!note) {
            const error = new Error("Note not found");
            error.statusCode = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            message: "Note deleted successfully",
        });
    }   
    catch (error) {
        next(error);
    }
}
