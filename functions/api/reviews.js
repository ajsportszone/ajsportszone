import {json,readJson,cleanText,serverError} from "../_shared/http.js";
export async function onRequestGet({env}) {
  try {
    if(!env.DB) return json({ok:false,error:"Database binding DB is missing."},503);
    const r=await env.DB.prepare("SELECT id,customer_name,rating,review_text,created_at FROM reviews WHERE approved=1 ORDER BY created_at DESC LIMIT 50").all();
    return json({ok:true,reviews:r.results||[]});
  } catch(e) { return serverError(); }
}
export async function onRequestPost({request,env}) {
  try {
    if(!env.DB) return json({ok:false,error:"Database binding DB is missing."},503);
    const b=await readJson(request), name=cleanText(b.name,100), review=cleanText(b.review,1000), rating=parseInt(b.rating,10);
    if(!name || !review || !Number.isInteger(rating) || rating<1 || rating>5)
      return json({ok:false,error:"Please enter your name, review and rating from 1 to 5."},400);
    await env.DB.prepare("INSERT INTO reviews(customer_name,rating,review_text,approved,created_at) VALUES(?,?,?,0,?)")
      .bind(name,rating,review,new Date().toISOString()).run();
    return json({ok:true,message:"Thank you! Your review has been submitted for approval."},201);
  } catch(e) {
    if(e instanceof SyntaxError || ["Request is too large.","Please send JSON data."].includes(e.message)) return json({ok:false,error:e.message},400);
    return serverError();
  }
}
