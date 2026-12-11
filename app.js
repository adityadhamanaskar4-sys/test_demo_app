const app= require('express')();
const path=require('path')
app.get("/",async(req,res)=>{
    res.sendFile(path.join(__dirname,"view.html"),(err)=>{
        if(err) 
            return res.status(500).json({error:"Internal Error"});
    });
})
app.get("/view/:id",async(req,res)=>{
    const {id}=req.params;
    res.sendFile(path.join(__dirname,`view${id}.html`),(err)=>{
        if(err) 
            return res.status(500).json({error:"Internal Error"});
    });
});
app.get('/healthz',async(req,res)=>{
    res.status(200).json({status:"ok"});
})
app.listen(80,()=>{
    console.log("app is on port 80");
})