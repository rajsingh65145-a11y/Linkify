const shortid=require('shortid')
const URL=require('../models/url')

async function handleGenerateShortURL(req,res){
    const body=req.body
    if(!body.url)return res.status(400).json({error:'url is required'})

let originalURL = body.url.trim();// extra spaces remove karne ke liye trim() use kiya hai
  if (!/^https?:\/\//i.test(originalURL)) {
    originalURL = 'https://' + originalURL;/*originalURL = 'https://' + originalURL;
  
Agar user ne sirf google.com ya www.youtube.com likha hai (bina http:// ya https:// ke), to uske aage 'https://' jod deta hai → https://google.com. */
  }

  /*Ye ek Regular Expression (Regex) check hai jo dekhta hai ki URL http:// ya https:// se start hota hai ya nahi:
^ → string ki shuruaat se check karo
https? → http ya https (s optional hai)
:\/\/ → :// match karo
i → case-insensitive (HTTP://, Https:// sab valid maane jayenge)
! → agar start nahi hota, to if block chalega. */

    const shortId=shortid();/*hortid package ki madad se ek unique random ID generate hoti hai (jaise rK8xP2a9q). Yahi aapke short URL ka code banega (e.g., http://localhost:8001/rK8xP2a9q). */

    await URL.create({
        shortId:shortId,
        redirectURL:originalURL,
        visitHistory:[],
        createdBy:req.user._id
    });

    const allUrls = await URL.find({});

    return res.render('home', {
        id: shortId,
        urls: allUrls,
    });
}/*controllers/url.js ka ye hissa naya short URL generate karke database me save karne aur updated home page dikhane ka kaam karta hai: */

// Get click analytics
async function handleGetAnalytics(req, res) {
  const shortId = req.params.shortId;
  const result = await URL.findOne({ shortId });
  if (!result) {
    return res.status(404).json({ error: 'Short URL not found' });
  }
  return res.json({
    totalClicks: result.visitHistory.length,
    analytics: result.visitHistory,
  });
}


module.exports={
    handleGenerateShortURL,
    handleGetAnalytics,
}