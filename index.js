const express = require('express');    
const cors = require('cors');        
const mongoose = require('mongoose');
const multer = require('multer');     
const path = require('path');          
const fs = require('fs');              

const app = express();
app.use(cors()); 
app.use(express.json());
app.use('/uploads', express.static('uploads')); 

if (!fs.existsSync('./uploads')) { fs.mkdirSync('./uploads'); }

const storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, 'uploads/'); },
    filename: (req, file, cb) => { cb(null, Date.now() + path.extname(file.originalname)); }
});
const upload = multer({ storage: storage });
     
const userSchema = mongoose.Schema({
    name: String, 
    email: String, 
    mobile: String,
    rollno: String, 
    aadhar: String,
    department: String,
    age: String,
    image: String 
}); 

const userModel = mongoose.model("user", userSchema);

app.get("/", async (req,res)=>{         
const data = await userModel.find({});
res.json({success: true, data});
});

app.post("/create", upload.single('image'), async (req,res)=> {
    const data = new userModel({...req.body, image: req.file ? req.file.filename : ""});
    await data.save();
    res.send({success: true, message: "Created"});
});
app.put("/update", upload.single('image'), async (req, res) => {
    try {
        const { _id, ...rest } = req.body; 
        
        let updateData = { ...rest };
        if (req.file) {
            updateData.image = req.file.filename;
        }

        const data = await userModel.updateOne({ _id: _id }, updateData);
        res.send({ success: true, message: "Updated Successfully", data: data });
    } catch (error) {
        console.error(error);
        res.status(500).send({ success: false, message: "Update failed" });
    }
});
app.delete('/delete/:id', async(req,res)=> {
    await userModel.deleteOne({_id: req.params.id});
    res.send({success: true, message: "Deleted"});    
});

mongoose.connect("mongodb://localhost:27017/CRUD").then(() => app.listen(8080));


