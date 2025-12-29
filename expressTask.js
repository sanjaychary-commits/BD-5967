let express=require('express')
let cors=require('cors')
let jwt=require('jsonwebtoken')
let app=express()
let Data=[]
let JWTSECRECTKEY="SANJYVIJAYQWER"
//Middleware
app.use(express.json()) 
app.use(cors())

let UserData=[{email:"sanjay@gmail.com",password:'sanjaychar'}]

function ValidationCheck(req,res,next){
     let Userdata=req.body
     if (Userdata.Name &&  Userdata.Email && Userdata.Password && Userdata.Number){
        if (Userdata.Email.endsWith("gmail.com")&& Userdata.Number.length==10){
              console.log("sucess")
              next()
        }else{
            res.send("fail email or Number is wrong")
        }
     }
}


function ValidationCheck2(req, res, next) {
    let Userdata = req.body;

    if (Userdata.Email) {
        if (!Userdata.Email.endsWith("@gmail.com")) {
            return res.status(400).send("Invalid Gmail format");
        }
    }

    if (Userdata.Number) {
        if (String(Userdata.Number).length !== 10) {
            return res.status(400).send("Number must be 10 digits");
        }
    }

    next();
}

let Logincheck=(req,res,next)=>{
       let {email,password}=req.body
       if (email && password){
            if (email.endsWith("@gmail.com")  && password.length==10){
                next()
            }else{
                res.send("check fields correctly")
            }
       }else{
         res.send("enter input fields")
       }
}


//  Authentication
app.post('/login',Logincheck,(req,res)=>{
        let {email,password}=req.body
        console.log(email,password)
        let NewObj = UserData.filter((item)=> item.email==email && item.password==password)
        if (!NewObj){
            res.json({"error user Not Found":NewObj})
        }
        console.log(NewObj)
        payload={
            email:NewObj.email,
            password:NewObj.password
        }

        let token = jwt.sign(payload,JWTSECRECTKEY)
        res.json({"store":token})
})

let Authentication=(req,res,next)=>{
       let Token=req.headers.authorization
       let CheckToken=jwt.verify(Token,JWTSECRECTKEY)
       if (CheckToken){
           next()
       }else{
          res.send("Login first")
       }
}


app.get('/',(req,res)=>{
      res.json({"Data":Data})
})

app.post('/senddata',Authentication,ValidationCheck
,(req,res)=>{
      let data=req.body
      Data.push(data)
      res.json({"data":Data})
})

app.put('/updateman/:id',(req,res)=>{
    try{
      const idToUpdate = req.params.id
      let updateData=req.body
      let UpdatedData1=Data.find(item=>item.id==idToUpdate)
      UpdatedData1.Name=updateData.Name
      UpdatedData1.Email=updateData.Email
      res.json({"update":Data})
    }catch(err){
        res.json({"error":err})
    }
})


app.patch('/patch/:id',Authentication, ValidationCheck2, (req, res) => {
    let Userid = req.params.id;
    let userdata = req.body;
    let person = Data.find(item => item.id == Userid);

    if (!person) {
        return res.status(404).send("User not found");
    }

    person.Name = userdata.Name || person.Name;
    person.Email = userdata.Email || person.Email;
    person.Password = userdata.Password || person.Password;
    person.Number = userdata.Number || person.Number;

    res.json({ "Message": "Updated Successfully", "Data": Data });
});



app.delete('/Delete/:id',Authentication, (req, res) => {
    let id = req.params.id;
    let index = Data.findIndex(item => item.id == id);
    console.log(index)
    if (index === -1) {
        return res.json({ message: "Item not found" });
    }
    Data.splice(index, 1);

    res.json({ message: "Deleted successfully", data: Data });
});


app.listen(3000,()=>{
    console.log("sanjay server is running")
})