const app= require('express')();
const path=require('path')
app.get("/",async(req,res)=>{
    res.sendFile(path.join(__dirname,"view.html"),(err)=>{
        if(err) 
            return res.status(500).send("Internal Error");
    });
})
app.get("/view",async(req,res)=>{
    res.sendFile(path.join(__dirname,"view1.html"),(err)=>{
        if(err) 
            return res.status(500).send("Internal Error");
    });
});
app.get('/healthz',async(req,res)=>{
    res.status(200).send("OK");
})
app.listen(80,()=>{
    console.log("app is on port 80");
})