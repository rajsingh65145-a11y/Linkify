const express =require('express')
const path=require('path')
const {connectToMongoDB}=require('./connect')
const {checkForAuthentication,restrictTo}=require('./middlewares/auth')
const cookieParser=require('cookie-parser')/*Express by default request ke Cookie header ko parse nahi karta (bina iske req.cookies undefined rehta hai). app.use(cookieParser()) lagane se Express har request ki cookies ko parse karke req.cookies object me daal deta hai. */

const URL=require('./models/url')






const urlRoute=require('./routes/url')
const staticRouter=require('./routes/staticrouter')
const userRoute=require('./routes/user')


const app=express()
const port=8001

/*cookie-parser ka main use hai request ke saath aayi hui cookies ko read karke unhe req.cookies object me available karana. */



connectToMongoDB('mongodb://127.0.0.1:27017/short-url')
.then(()=>console.log('mongodb connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.set('view engine', 'ejs');

/*Ye Express ko batata hai ki aap template engine ke roop me EJS (Embedded JavaScript) use kar rahe hain.
Iska fayda ye hai ki jab aap routes/controllers me res.render('home') ya res.render('login') likhte hain, to aapko .ejs extension likhne ki zaroorat nahi padti — Express khud home.ejs ya login.ejs dhoondh kar usko HTML me convert karke bhej deta hai. */

  app.set('views',path.resolve('./Views'))
/*Ye Express ko batata hai ki aapki saari .ejs template files kis folder me rakhi hain (./Views folder me).
path.resolve('./Views') relative path ko absolute path me convert kar deta hai, taaki Express ko exact folder location mil sake (chahe server kisi bhi directory se chalaya jaaye). By default Express views (lowercase) folder dhoondhta hai, aur yahan aapke folder ka naam Views (capital V) hai, isliye ye path batana zaroori hai. */
  
app.use(express.json())

app.use(express.urlencoded({extended:false}))/*Conversation Log
index.js me ccokie parser kyu import kiya gaya hai iska kaam kya hai

index.js me cookie-parser ko incoming HTTP requests ki cookies ko read/parse karne ke liye import kiya gaya hai.

Iska kaam kya hai?

Express by default request ke Cookie header ko parse nahi karta (bina iske req.cookies undefined rehta hai). app.use(cookieParser()) lagane se Express har request ki cookies ko parse karke req.cookies object me daal deta hai.

Aapke project me ye kaise use ho raha hai:
Login par cookie set hoti hai: controllers/user.js me login hone par user ka token browser cookie me save kiya jaata hai:
js
res.cookie("token", token)
Har request par cookie parse hoti hai: index.js me checkForAuthentication se pehle cookieParser() middleware lagaya gaya hai:
js
app.use(cookieParser());
app.use(checkForAuthentication);
Authentication me token read hota hai: middlewares/auth.js me checkForAuthentication isi req.cookies?.token ko padh kar user ko verify karta hai (getUser(token)) aur req.user set karta hai.

Agar cookieParser() hata diya jaaye, to req.cookies undefined rahega, req.user null set hoga, aur protected routes (jaise /url) user ko baar-baar /login par redirect kar denge.

app.set('view engine', 'ejs');

  app.set('views',path.resolve('./Views'))
iska mainly kya use hai

index.js me ye dono lines Server-Side Rendering (SSR) ke liye use hui hain, taaki Express backend se dynamic HTML pages (EJS templates) render karke browser ko bhej sake:

app.set('view engine', 'ejs')

Ye Express ko batata hai ki aap template engine ke roop me EJS (Embedded JavaScript) use kar rahe hain.
Iska fayda ye hai ki jab aap routes/controllers me res.render('home') ya res.render('login') likhte hain, to aapko .ejs extension likhne ki zaroorat nahi padti — Express khud home.ejs ya login.ejs dhoondh kar usko HTML me convert karke bhej deta hai.

app.set('views', path.resolve('./Views'))

Ye Express ko batata hai ki aapki saari .ejs template files kis folder me rakhi hain (./Views folder me).
path.resolve('./Views') relative path ko absolute path me convert kar deta hai, taaki Express ko exact folder location mil sake (chahe server kisi bhi directory se chalaya jaaye). By default Express views (lowercase) folder dhoondhta hai, aur yahan aapke folder ka naam Views (capital V) hai, isliye ye path batana zaroori hai.
Aapke project me iska use:
routes/staticrouter.js me res.render('home', { urls: allUrls }), res.render('signup'), aur res.render('login') isi setup ki wajah se ./Views folder se .ejs files utha kar render karte hain.
controllers/user.js me galat login par res.render('login', { error: ... }) bhi isi ke through page render karta hai.
app.use(express.urlencoded({extended:false}))

index.js me app.use(express.urlencoded({ extended: false })) ka main kaam HTML forms se aane wale data ko parse karke req.body me daalna hai. */
app.use(cookieParser());
app.use(checkForAuthentication);
/*Authentication me token read hota hai: middlewares/auth.js me checkForAuthentication isi req.cookies?.token ko padh kar user ko verify karta hai (getUser(token)) aur req.user set karta hai. */




app.use("/url",restrictTo(["NORMAL","ADMIN"]),urlRoute)
app.use("/user",userRoute)
app.use("/",staticRouter,)




app.get('/:shortId',async(req,res)=>{
   const shortId=req.params.shortId;

  if (shortId === 'favicon.ico') return res.status(204).end();

  const entry= await URL.findOneAndUpdate({
       shortId
   },{
    $push:{
        visitHistory:{
            timestamp:Date.now()
        }
    }
   }
);
if (!entry) {
    return res.status(404).json({ error: 'Short URL not found' });
  }
res.redirect(entry.redirectURL)
})

app.listen(port,()=>console.log(`server is running on port ${port}`))